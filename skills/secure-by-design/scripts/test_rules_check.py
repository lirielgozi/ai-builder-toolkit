#!/usr/bin/env python3
"""Tests for rules_check.py. Run: python test_rules_check.py"""
import contextlib
import io
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import rules_check  # noqa: E402

TODAY = date(2026, 12, 25)


def rule(rule_id="AA-01", legal=False, **changes):
    fields = {
        "Tags": "site, api", "Applies when": "Always.", "Requirement": "Do it.", "Why": "Because.",
        "Test": "Try it.", "Source": "https://example.org/a",
        "Last checked": "2026-12-01", "Review every": "90 days", "Status": "verified",
    }
    if legal:
        fields.update({"Jurisdiction": "X", "Threshold": "None", "Lawyer": "No."})
    for name, value in changes.items():
        name = name.replace("_", " ")
        if value is None:
            fields.pop(name)
        else:
            fields[name] = value
    lines = [f"### {rule_id}: A title"] + [f"- **{k}:** {v}" for k, v in fields.items()]
    return "\n".join(lines) + "\n"


class RulesCheck(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.skill = Path(folder.name)
        (self.skill / "references").mkdir()

    def write(self, name, *parts):
        path = self.skill / name
        path.write_text("# Heading\n\n" + "\n".join(parts), encoding="utf-8")

    def errors(self):
        return rules_check.load(self.skill, TODAY)[1]

    def assertProblem(self, text):
        found = self.errors()
        self.assertTrue(any(text in e for e in found), f"{text!r} not in {found}")

    def run_main(self, *args):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = rules_check.main(["--skill", str(self.skill), "--today", "2026-12-25", *args])
        return code, out.getvalue(), err.getvalue()

    def test_valid_files_pass(self):
        self.write("references/rules-a.md", rule(), rule("AA-02"))
        self.write("references/legal-b.md", rule("BB-01", legal=True))
        self.assertEqual(self.errors(), [])

    def test_no_rule_files_is_an_error(self):
        self.assertProblem("no rule files")

    def test_file_without_rules_is_an_error(self):
        self.write("references/rules-a.md", "Text only.")
        self.assertProblem("no rules in this file")

    def test_duplicate_id(self):
        self.write("references/rules-a.md", rule(), rule())
        self.assertProblem("already used")

    def test_prefix_stays_in_one_file(self):
        self.write("references/rules-a.md", rule())
        self.write("references/rules-b.md", rule("AA-02"))
        self.assertProblem("belongs to rules-a.md")

    def test_malformed_heading(self):
        self.write("references/rules-a.md", rule("AA-1"))
        self.assertProblem("heading is not")

    def test_every_missing_field_is_reported(self):
        for name in rules_check.BASE_FIELDS:
            with self.subTest(name):
                self.write("references/rules-a.md", rule(**{name: None}))
                self.assertProblem(f'missing the field "{name}"')

    def test_empty_field_counts_as_missing(self):
        self.write("references/rules-a.md", rule(Test=""))
        self.assertProblem('missing the field "Test"')

    def test_legal_rules_need_legal_fields(self):
        self.write("references/legal-a.md", rule())
        for name in rules_check.LEGAL_FIELDS:
            self.assertProblem(f'missing the field "{name}"')

    def test_duplicate_and_unknown_fields(self):
        self.write("references/rules-a.md", rule() + "- **Test:** Again.\n- **Tset:** Typo.\n")
        self.assertProblem("twice")
        self.assertProblem('unknown field "Tset"')

    def test_stray_line_in_a_rule(self):
        self.write("references/rules-a.md", rule() + "A loose line.\n")
        self.assertProblem("not a field")

    def test_bad_dates(self):
        for value in ("2026-02-30", "25/12/2026", "20261201", "2026-1-2", "2026-W01-1"):
            with self.subTest(value):
                self.write("references/rules-a.md", rule(Last_checked=value))
                self.assertProblem("bad date")

    def test_future_date(self):
        self.write("references/rules-a.md", rule(Last_checked="2026-12-26"))
        self.assertProblem("in the future")

    def test_review_limits(self):
        self.write("references/rules-a.md", rule(Review_every="181 days"))
        self.assertProblem("within 180 days")
        self.write("references/rules-a.md", rule(Review_every="soon"))
        self.assertProblem("number of days")
        self.write("references/legal-b.md", rule("BB-01", legal=True, Review_every="91 days"))
        self.assertProblem("within 90 days")

    def test_sources(self):
        self.write("references/rules-a.md", rule(Source="https://example.org/a,_b, https://example.org/c"))
        self.assertEqual(self.errors(), [])
        self.write("references/rules-a.md", rule(Source="https://example.org/a, some blog"))
        self.assertProblem("not a URL")

    def test_unverified_needs_open_note(self):
        self.write("references/rules-a.md", rule(Status="unverified"))
        self.assertProblem('needs an "Open" field')
        self.write("references/rules-a.md", rule(Status="partly verified", Open="The date."))
        self.assertEqual(self.errors(), [])
        self.write("references/rules-a.md", rule(Status="probably"))
        self.assertProblem("use one of")

    def test_mentioned_ids_must_exist(self):
        self.write("references/rules-a.md", rule(Why="See AA-09. SI is not a rule. UTF-16 neither."))
        self.assertProblem("mentions AA-09")
        self.assertEqual(len(self.errors()), 1)

    def test_retired_id_cannot_return(self):
        self.write("references/rules-a.md", rule(), rule("AA-02"))
        self.write("references/changelog.md", "- Retired: AA-02, merged into AA-01.")
        self.assertProblem("AA-02 was retired")
        self.write("references/rules-a.md", rule())
        self.assertEqual(self.errors(), [])

    def test_links(self):
        self.write("references/rules-a.md", rule())
        self.write("SKILL.md", "[a](references/rules-a.md#x) [b](https://example.org) [c](#d)")
        self.assertEqual(self.errors(), [])
        self.write("SKILL.md", "[a](references/gone.md)")
        self.assertProblem("missing file: references/gone.md")

    def test_stale_uses_each_rules_own_limit(self):
        self.write("references/rules-a.md",
                   rule("AA-01", Last_checked="2026-09-26"),                          # 90 days: not yet
                   rule("AA-02", Last_checked="2026-09-25"),                          # 91 days: old
                   rule("AA-03", Last_checked="2026-09-25", Review_every="180 days"))
        rules, errors = rules_check.load(self.skill, TODAY)
        self.assertEqual(errors, [])
        self.assertEqual([r.id for _, r in rules_check.old_rules(rules, TODAY)], ["AA-02"])
        self.assertEqual([r.id for _, r in rules_check.old_rules(rules, TODAY, 30)],
                         ["AA-02", "AA-03", "AA-01"])

    def test_old_rules_do_not_fail_the_run(self):
        self.write("references/rules-a.md", rule(Last_checked="2020-01-01"))
        code, out, _ = self.run_main("--stale")
        self.assertEqual(code, 0)
        self.assertIn("past their review time (1)", out)

    def test_errors_fail_the_run(self):
        self.write("references/rules-a.md", rule(Why=None))
        self.assertEqual(self.run_main()[0], 1)

    def test_show_prints_only_the_chosen_rules(self):
        self.write("references/rules-a.md", rule(), rule("AA-02", Why="Second."))
        code, out, _ = self.run_main("--show", "aa-02")
        self.assertEqual(code, 0)
        self.assertIn("Second.", out)
        self.assertNotIn("AA-01", out)
        code, _, err = self.run_main("--show", "AA-01,AA-07")
        self.assertEqual(code, 1)
        self.assertIn("AA-07", err)


    def test_bad_tag(self):
        self.write("references/rules-a.md", rule(Tags="site, Big Tag"))
        self.assertProblem('bad tag "Big Tag"')

    def test_tags_choose_rules(self):
        self.write("references/rules-a.md", rule(), rule("AA-02", Tags="login"))
        code, out, _ = self.run_main("--list", "--tags", "login")
        self.assertEqual(code, 0)
        self.assertEqual(out.strip(), "AA-02  A title  [login]")
        code, out, _ = self.run_main("--tags", "login,site")
        self.assertIn("AA-01", out)
        self.assertIn("AA-02", out)
        code, out, _ = self.run_main("--tags")
        self.assertEqual(out.split("\n")[:3], ["api  1", "login  1", "site  1"])
        code, _, err = self.run_main("--list", "--tags", "logn")
        self.assertEqual(code, 1)
        self.assertIn("tag logn", err)

    def test_audit_prints_the_short_form(self):
        self.write("references/rules-a.md", rule(), rule("AA-02", Tags="login"))
        code, out, _ = self.run_main("--audit", "AA-01")
        self.assertEqual(code, 0)
        self.assertEqual(out.strip().split("\n"),
                         ["AA-01 A title", "  Must: Do it.", "  Test: Try it."])
        self.assertIn("AA-02", self.run_main("--audit", "--tags", "login")[1])
        out = self.run_main("--audit")[1]
        self.assertTrue("AA-01" in out and "AA-02" in out)
        self.assertEqual(self.run_main("--audit", "AA-09")[0], 1)


class RealSkill(unittest.TestCase):
    def test_the_real_rules_are_valid(self):
        self.assertEqual(rules_check.load(HERE.parent, date.today())[1], [])

    def test_output_is_utf8_whatever_the_console_says(self):
        import os
        env = {k: v for k, v in os.environ.items() if k != "PYTHONUTF8"}
        env["PYTHONIOENCODING"] = "cp1252"
        done = subprocess.run([sys.executable, str(HERE / "rules_check.py"), "--show", "LI-05"],
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("פרסומת", done.stdout.decode("utf-8"))


if __name__ == "__main__":
    unittest.main()
