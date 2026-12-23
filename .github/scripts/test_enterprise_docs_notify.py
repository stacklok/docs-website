# SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
# SPDX-License-Identifier: Apache-2.0

import json
import os
from pathlib import Path
import subprocess
import tempfile
import textwrap
import unittest

from post_autogen_docs_slack import build_message


class EnterpriseDocsNotificationTests(unittest.TestCase):
    def compose(self, labels, *, stable=False, event="pull_request_target", comment=None, draft=None, author="app/stacklok-octosts", review_requests=(), content=False, references_unchanged=False, base="main"):
        workflow = (Path(__file__).resolve().parents[1] / "workflows/enterprise-docs-notify.yml").read_text()
        step = workflow.split("      - name: Resolve PR and compose notification\n", 1)[1]
        script = textwrap.dedent(step.split("        run: |\n", 1)[1].split("\n      # Only the deterministic", 1)[0])
        pr = {
            "author": {"login": author},
            "assignees": [{"login": "release-owner"}],
            "reviewRequests": list(review_requests),
            "baseRefName": base, "headRefName": "sep/references-v0.26.0",
            "isCrossRepository": False, "isDraft": (not stable) if draft is None else draft, "state": "OPEN",
            "body": ("<!-- sep-docs-stage: stable -->" if stable else "<!-- sep-docs-stage: beta -->")
                    + ("\n<!-- sep-docs-references: unchanged -->" if references_unchanged else "")
                    + ("\n<!-- sep-docs-content:start -->\nDrafted.\n<!-- sep-docs-content:end -->" if content else ""),
            "labels": [{"name": label} for label in labels],
            "url": "https://github.com/stacklok/docs-website/pull/1317",
        }
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            gh = root / "gh"
            gh.write_text("#!/bin/sh\nprintf '%s\\n' \"$PR_FIXTURE\"\n")
            gh.chmod(0o755)
            message = root / "message.json"
            result = subprocess.run(
                ["bash", "-eo", "pipefail", "-c", script],
                env={**os.environ, "PATH": f"{root}:{os.environ['PATH']}",
                     "PR_NUMBER": "1317", "GITHUB_REPOSITORY": "stacklok/docs-website",
                     "GITHUB_OUTPUT": str(root / "output"), "MESSAGE_FILE": str(message),
                     "PR_FIXTURE": json.dumps(pr), "EVENT_NAME": event,
                     "COMMENT_BODY": comment if comment is not None else "<!-- sep-docs-stable:v0.26.0 -->\nStable is live."},
                capture_output=True, text=True,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            return json.loads(message.read_text()) if message.exists() else None

    def test_reference_notification_states_stable_gate_before_scope(self):
        content = self.compose(["autogen-docs"])
        message = build_message(content, content["pr_url"], {})
        self.assertIn("Do not merge until v0.26.0 is on Stable.", message)
        self.assertIn("The PR stays in draft until then", message)
        self.assertLess(message.index("Do not merge until"), message.index("Refreshed API"))
        self.assertIn("*Owner:* @release-owner", message)
        self.assertNotIn("Target: 2 business days", message)

    def test_reference_notification_does_not_mention_drafted_content(self):
        content = self.compose(["autogen-docs"], review_requests=[{"__typename": "User", "login": "contributor"}])
        message = build_message(content, content["pr_url"], {})
        self.assertNotIn("AI-drafted", message)
        self.assertIn("*Owners:* @release-owner @contributor", message)

    CONTENT_COMMENT = "<!-- sep-docs-content-ready:v0.26.0 -->\nDrafted content is on the branch."

    def test_beta_content_notification_points_reviewers_at_the_drafted_content(self):
        content = self.compose(["autogen-docs"], content=True, event="issue_comment", comment=self.CONTENT_COMMENT,
                               review_requests=[{"__typename": "User", "login": "contributor"}])
        message = build_message(content, content["pr_url"], {"contributor": "U456"})
        self.assertIn("Do not merge until v0.26.0 is on Stable.", message)
        self.assertIn("Includes refreshed references and AI-drafted guides.", message)
        self.assertIn("*Owner:* @release-owner - coordinate review before Stable, then merge after promotion.", message)
        self.assertNotIn("collect the approvals", message)
        self.assertNotIn("Target: 2 business days", message)
        self.assertIn("*Also review:* <@U456> - the docs for your own changes", message)
        self.assertNotIn("any of you can review and merge", message)

    def test_reviewers_who_share_a_note_get_one_line(self):
        content = self.compose(["autogen-docs"], content=True, event="issue_comment", comment=self.CONTENT_COMMENT,
                               review_requests=[{"__typename": "User", "login": login} for login in ("alice", "bob")])
        message = build_message(content, content["pr_url"], {"alice": "U1"})
        self.assertIn("*Also review:* <@U1> @bob - the docs for your own changes", message)
        content["reviewers"][1]["note"] = "timeout flag"
        message = build_message(content, content["pr_url"], {"alice": "U1"})
        self.assertIn("*Also review:*\n• <@U1> - the docs for your own changes\n• @bob - timeout flag", message)

    def test_content_only_notification_does_not_claim_the_references_were_refreshed(self):
        beta = self.compose(["autogen-docs"], content=True, references_unchanged=True, event="issue_comment", comment=self.CONTENT_COMMENT)
        message = build_message(beta, beta["pr_url"], {})
        self.assertIn("Includes AI-drafted guides.", message)
        stable = self.compose(["autogen-docs"], stable=True, content=True, references_unchanged=True, event="issue_comment")
        stable_message = build_message(stable, stable["pr_url"], {})
        self.assertIn("Includes AI-drafted guides.", stable_message)
        for text in (message, stable_message):
            for stale in ("references", "API", "CRD", "Helm"):
                self.assertNotIn(stale, text)

    def test_label_event_leaves_content_prs_to_the_content_comment(self):
        self.assertIsNone(self.compose(["autogen-docs"], content=True))

    def test_content_comment_requires_matching_release_and_a_content_beta_pr(self):
        for options in (
            {"comment": "<!-- sep-docs-content-ready:v0.27.0 -->\nDrafted."},
            {"comment": self.CONTENT_COMMENT, "content": False},
            {"comment": self.CONTENT_COMMENT, "content": True, "stable": True},
            {"comment": self.CONTENT_COMMENT, "content": True, "author": "someone-else"},
            {"comment": "Drafted content is on the branch.\n" + self.CONTENT_COMMENT, "content": True},
        ):
            with self.subTest(options=options):
                self.assertIsNone(self.compose(["autogen-docs"], event="issue_comment", **options))

    def test_stable_content_notification_asks_for_review_before_merging(self):
        content = self.compose(["autogen-docs"], stable=True, event="issue_comment", content=True)
        message = build_message(content, content["pr_url"], {})
        self.assertIn("is live on Stable", message)
        self.assertIn("Review, then merge to publish the docs.", message)
        self.assertIn("Includes refreshed references and AI-drafted guides.", message)
        self.assertNotIn("before Stable", message)

    def test_stable_comment_announces_ready_pr(self):
        content = self.compose(["autogen-docs"], stable=True, event="issue_comment")
        message = build_message(content, content["pr_url"], {})
        self.assertIn("is live on Stable", message)
        self.assertIn("ready for review", message)
        self.assertNotIn("Do not merge", message)
        self.assertIn("*Owner:* @release-owner", message)

    def test_stable_promoter_shares_the_owner_line(self):
        content = self.compose(["autogen-docs"], stable=True, event="issue_comment", review_requests=[
            {"__typename": "User", "login": "promoter"},
            {"__typename": "User", "login": "Release-Owner"},
            {"__typename": "Bot", "login": "copilot-pull-request-reviewer"},
            {"__typename": "Team", "name": "Docs team", "slug": "docs"},
        ])
        message = build_message(content, content["pr_url"], {"promoter": "U123"})
        self.assertIn("*Owners:* @release-owner <@U123> - either of you can review and merge.", message)
        self.assertNotIn("copilot", message)
        self.assertNotIn("Also review", message)

    def test_three_owners_use_any_wording(self):
        content = self.compose(["autogen-docs"], stable=True, event="issue_comment", review_requests=[
            {"__typename": "User", "login": "promoter"}, {"__typename": "User", "login": "rerunner"},
        ])
        message = build_message(content, content["pr_url"], {})
        self.assertIn("*Owners:* @release-owner @promoter @rerunner - any of you can review and merge.", message)

    def test_stable_comment_requires_matching_release_and_ready_state(self):
        for options in (
            {"stable": True, "comment": "<!-- sep-docs-stable:v0.27.0 -->\nStable is live."},
            {"stable": True, "draft": True},
            {"stable": False, "draft": False},
            {"stable": True, "author": "someone-else"},
        ):
            with self.subTest(options=options):
                self.assertIsNone(self.compose(["autogen-docs"], event="issue_comment", **options))

    def test_delayed_label_event_does_not_repeat_stable_announcement(self):
        self.assertIsNone(self.compose(["autogen-docs"], stable=True))

    def test_manual_retry_uses_current_release_stage(self):
        content = self.compose(["autogen-docs"], stable=True, event="workflow_dispatch")
        self.assertIn("docs ready for review", content["headline"])

    def test_ready_state_alone_does_not_announce_stable(self):
        content = self.compose(["autogen-docs"], draft=False, event="workflow_dispatch")
        message = build_message(content, content["pr_url"], {})
        self.assertIn("awaiting Stable", message)
        self.assertNotIn("stays in draft", message)
        self.assertNotIn("is live on Stable", message)

    def test_pr_built_on_the_previous_release_says_to_wait_for_it(self):
        for options in ({}, {"stable": True, "event": "issue_comment"}):
            with self.subTest(options=options):
                content = self.compose(["autogen-docs"], base="sep/references-v0.25.0", **options)
                message = build_message(content, content["pr_url"], {})
                self.assertIn("Do not merge this PR yet.* It builds on the v0.25.0 docs PR", message)
                self.assertNotIn("merge to publish", message)
                self.assertIn("*Owner:* @release-owner", message)
        self.assertNotIn("Do not merge this PR yet", str(self.compose(["autogen-docs"])))
        self.assertIsNone(self.compose(["autogen-docs"], base="someone/branch"))

    def test_unlabeled_pr_does_not_produce_a_notification(self):
        self.assertIsNone(self.compose([]))


if __name__ == "__main__":
    unittest.main()
