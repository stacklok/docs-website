# SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
# SPDX-License-Identifier: Apache-2.0

import datetime
import unittest

from remind_autogen_docs_slack import (
    add_business_days,
    build_message,
    business_days_between,
    overdue_prs,
)

UTC = datetime.timezone.utc


def at(text):
    return datetime.datetime.fromisoformat(text).replace(tzinfo=UTC)


def pr(number, ready, *, draft=False, author="renovate", owner="owner",
       reviewers=(), decision="REVIEW_REQUIRED", head="renovate/toolhive",
       base="main"):
    return {
        "number": number,
        "title": "Update stacklok/toolhive to v1.0.{}".format(number),
        "url": "https://github.com/stacklok/docs-website/pull/{}".format(number),
        "isDraft": draft,
        "createdAt": "2026-01-01T00:00:00Z",
        "author": {"login": author},
        "assignees": {"nodes": [{"login": owner}] if owner else []},
        "reviewRequests": {"nodes": [
            {"requestedReviewer": {"login": login}} for login in reviewers
        ]},
        "reviewDecision": decision,
        "headRefName": head,
        "baseRefName": base,
        "timelineItems": {"nodes": [{"createdAt": ready}]},
    }


class BusinessDayTests(unittest.TestCase):
    def test_weekday_deadline(self):
        # Thursday afternoon -> due Monday afternoon.
        self.assertEqual(add_business_days(at("2026-12-10T23:10:00"), 2),
                         at("2026-12-14T23:10:00"))

    def test_weekend_start_counts_from_monday(self):
        self.assertEqual(add_business_days(at("2026-12-12T15:00:00"), 2),
                         at("2026-12-16T00:00:00"))

    def test_age_skips_weekends(self):
        self.assertEqual(business_days_between(at("2026-12-04T21:00:00"),
                                               at("2026-12-14T14:00:00")), 6)


class OverdueTests(unittest.TestCase):
    now = at("2026-12-14T14:00:00")  # Monday

    def test_selects_only_overdue_ready_bot_prs(self):
        prs = [
            pr(1, "2026-12-04T21:54:07Z"),               # overdue
            pr(2, "2026-12-10T23:10:52Z"),               # due tonight
            pr(3, "2026-12-01T00:00:00Z", draft=True),   # draft
            pr(4, "2026-12-01T00:00:00Z", author="someone"),
            pr(5, "2026-12-01T00:00:00Z", author="stacklok-octosts"),
        ]
        self.assertEqual([p["number"] for p, _, _ in overdue_prs(prs, self.now)],
                         [5, 1])

    def test_enterprise_prs_are_overdue_after_one_business_day(self):
        prs = [
            pr(1, "2026-12-11T12:00:00Z"),  # Friday, within two business days
            pr(2, "2026-12-11T12:00:00Z", head="sep/references-v0.36.0"),
            pr(3, "2026-12-11T15:00:00Z", head="sep/support-matrix-v0.36.0"),  # due in an hour
            pr(4, "2026-12-01T00:00:00Z", head="sep/references-v0.37.0",
               base="sep/references-v0.36.0"),  # waits for the prior release
        ]
        overdue = overdue_prs(prs, self.now)
        self.assertEqual([p["number"] for p, _, _ in overdue], [2])
        message = build_message(overdue, {})
        self.assertTrue(message.startswith(
            ":hourglass_flowing_sand: *Enterprise docs PRs that should have merged after Stable*"))
        self.assertIn("ready for 1 business day\n", message)
        self.assertNotIn("review target", message)

    def test_enterprise_and_other_prs_get_separate_sections(self):
        message = build_message(overdue_prs([
            pr(1, "2026-12-01T00:00:00Z", head="sep/references-v0.36.0"),
            pr(2, "2026-12-04T21:54:07Z"),
        ], self.now), {})
        first, second = message.split("*Enterprise docs PRs that should have merged after Stable*")
        self.assertIn("2-business-day review target", first)
        self.assertIn("/pull/2|", first)
        self.assertIn("/pull/1|", second)
        self.assertNotIn("/pull/1|", first)

    def test_message_tags_owner_and_pending_reviewers(self):
        overdue = overdue_prs([
            pr(1, "2026-12-04T21:54:07Z", reviewers=["owner", "alice"]),
        ], self.now)
        message = build_message(overdue, {"owner": "U1"})
        self.assertIn("ready for 6 business days", message)
        self.assertIn("*Owner:* <@U1>\n", message + "\n")
        self.assertIn("*Waiting on review:* @alice", message)

    def test_approved_pr_with_no_pending_reviews_is_ready(self):
        overdue = overdue_prs([
            pr(1, "2026-12-04T21:54:07Z", reviewers=["owner"],
               decision="APPROVED"),
        ], self.now)
        message = build_message(overdue, {})
        self.assertIn("@owner - approved, ready to merge", message)
        self.assertNotIn("Waiting on review", message)

    def test_partial_approval_still_lists_pending_reviewers(self):
        overdue = overdue_prs([
            pr(1, "2026-12-04T21:54:07Z", reviewers=["owner", "alice"],
               decision="APPROVED"),
        ], self.now)
        message = build_message(overdue, {})
        self.assertNotIn("ready to merge", message)
        self.assertIn("*Waiting on review:* @alice", message)

    def test_missing_owner(self):
        overdue = overdue_prs([pr(1, "2026-12-04T21:54:07Z", owner=None)],
                              self.now)
        self.assertIn("No owner assigned", build_message(overdue, {}))


if __name__ == "__main__":
    unittest.main()
