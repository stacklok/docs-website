#!/usr/bin/env python3
"""Post a Slack reminder for autogen-docs PRs past their review target.

Reads the open autogen-docs PRs that the workflow fetched with `gh api
graphql`, finds the ones that have been ready for review for more than
two business days, and posts one message listing them. Nothing is posted
when no PR is overdue.

Enterprise (SEP) docs are reviewed before Stable and merged right after
promotion, so those PRs are overdue after one business day and listed
under their own heading. One that still targets the previous release's
branch cannot merge yet, so it is left out.

The SLA clock starts at the PR's last ready_for_review event, because
release PRs stay in draft while docs are generated (and SEP PRs stay in
draft until Stable promotion). Business days are Monday through Friday
in UTC; holidays are not skipped.

Slack handle resolution and posting reuse post_autogen_docs_slack.

Python 3 standard library only.
"""

import datetime
import json
import os
import sys

from post_autogen_docs_slack import (
    build_login_to_slack_id,
    fail,
    normalize_handle,
    require_env,
    reviewer_tag,
    slack_post_json,
)

SLA_BUSINESS_DAYS = 2
SEP_SLA_BUSINESS_DAYS = 1
BOT_AUTHORS = {"renovate", "renovate[bot]", "stacklok-octosts",
               "stacklok-octosts[bot]"}


def parse_time(value):
    return datetime.datetime.strptime(value, "%Y-%m-%dT%H:%M:%SZ").replace(
        tzinfo=datetime.timezone.utc
    )


def add_business_days(start, days):
    """Return the moment `days` business days after `start`.

    A start time on a weekend is moved to the following Monday at 00:00
    UTC before counting, so a PR opened on Saturday is due end of Tuesday.
    """
    current = start
    while current.weekday() >= 5:
        current = (current + datetime.timedelta(days=1)).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
    remaining = days
    while remaining > 0:
        current += datetime.timedelta(days=1)
        if current.weekday() < 5:
            remaining -= 1
    return current


def business_days_between(start, end):
    """Count weekdays from start's date (exclusive) to end's date (inclusive)."""
    count = 0
    day = start.date()
    while day < end.date():
        day += datetime.timedelta(days=1)
        if day.weekday() < 5:
            count += 1
    return count


def ready_time(pr):
    events = (pr.get("timelineItems") or {}).get("nodes") or []
    for event in reversed(events):
        if isinstance(event, dict) and event.get("createdAt"):
            return parse_time(event["createdAt"])
    return parse_time(pr["createdAt"])


def is_sep(pr):
    return (pr.get("headRefName") or "").startswith("sep/")


def overdue_prs(prs, now):
    """Return (pr, ready_at, age_in_business_days) for overdue PRs, oldest first."""
    result = []
    for pr in prs:
        if not isinstance(pr, dict) or not pr.get("number"):
            continue
        if pr.get("isDraft"):
            continue
        author = ((pr.get("author") or {}).get("login") or "").lower()
        if author not in BOT_AUTHORS:
            continue
        if is_sep(pr) and pr.get("baseRefName") != "main":
            continue
        ready_at = ready_time(pr)
        sla = SEP_SLA_BUSINESS_DAYS if is_sep(pr) else SLA_BUSINESS_DAYS
        if now <= add_business_days(ready_at, sla):
            continue
        result.append((pr, ready_at, business_days_between(ready_at, now)))
    result.sort(key=lambda item: item[1])
    return result


def escape(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def logins(pr, field, key):
    nodes = (pr.get(field) or {}).get("nodes") or []
    found = []
    for node in nodes:
        login = ((node or {}).get(key) or {}).get("login") if key else (
            (node or {}).get("login")
        )
        if login:
            found.append(login)
    return found


def build_message(overdue, login_to_slack_id):
    sections = (
        (":hourglass_flowing_sand: *Release docs PRs past the {}-business-day "
         "review target*".format(SLA_BUSINESS_DAYS),
         [item for item in overdue if not is_sep(item[0])]),
        (":hourglass_flowing_sand: *Enterprise docs PRs that should have "
         "merged after Stable*",
         [item for item in overdue if is_sep(item[0])]),
    )
    return "\n\n".join(
        build_section(heading, prs, login_to_slack_id)
        for heading, prs in sections if prs
    )


def build_section(heading, overdue, login_to_slack_id):
    lines = [heading]
    for pr, _, age in overdue:
        title = escape(str(pr.get("title") or "PR #{}".format(pr["number"])))
        lines.append("")
        lines.append("<{}|{}> - ready for {} business day{}".format(
            pr["url"], title, age, "" if age == 1 else "s"
        ))

        owners = logins(pr, "assignees", None)
        owner_keys = {normalize_handle(login) for login in owners}
        pending = [
            login for login in logins(pr, "reviewRequests", "requestedReviewer")
            if normalize_handle(login) not in owner_keys
        ]

        # reviewDecision turns APPROVED after a single approval, but every
        # requested reviewer is expected to review, so the PR is ready only
        # once no requests remain open.
        ready = pr.get("reviewDecision") == "APPROVED" and not pending

        if owners:
            tags = " ".join(reviewer_tag(o, login_to_slack_id) for o in owners)
            if ready:
                lines.append("• *Owner:* {} - approved, ready to merge".format(tags))
            else:
                lines.append("• *Owner:* {}".format(tags))
        else:
            lines.append("• *No owner assigned* - a docs maintainer needs to adopt it")

        if pending:
            lines.append("• *Waiting on review:* {}".format(
                " ".join(reviewer_tag(r, login_to_slack_id) for r in pending)
            ))
    return "\n".join(lines)


def load_prs(path):
    try:
        with open(path, "r", encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, ValueError) as exc:
        fail("Could not read PR list {}: {}".format(path, exc))
    nodes = (((data or {}).get("data") or {}).get("search") or {}).get("nodes")
    if not isinstance(nodes, list):
        fail("PR list {} has no data.search.nodes array".format(path))
    return nodes


def main():
    prs = load_prs(require_env("PRS_FILE"))
    now = datetime.datetime.now(datetime.timezone.utc)
    overdue = overdue_prs(prs, now)
    if not overdue:
        print("No autogen-docs PRs past the review target.")
        return

    if os.environ.get("DRY_RUN") == "true":
        print(build_message(overdue, {}))
        return

    token = require_env("SLACK_BOT_TOKEN")
    channel = require_env("DOCS_SLACK_CHANNEL_ID")
    message = build_message(overdue, build_login_to_slack_id(token))
    response = slack_post_json(
        token, "chat.postMessage",
        {"channel": channel, "text": message, "unfurl_links": False},
    )
    if not response.get("ok"):
        print(json.dumps(response, indent=2), file=sys.stderr)
        fail("Slack chat.postMessage failed")
    print("Posted reminder for {} PR(s) to {}.".format(len(overdue), channel))


if __name__ == "__main__":
    main()
