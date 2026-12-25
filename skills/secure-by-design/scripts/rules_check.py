#!/usr/bin/env python3
"""Check the rule files of the secure-by-design skill, list old rules, print chosen rules.

    python rules_check.py                      validate every rule file
    python rules_check.py --stale              also list rules past their own review time
    python rules_check.py --older-than 90      also list rules last checked over 90 days ago
    python rules_check.py --list               one line per rule: id, title, tags
    python rules_check.py --list --tags ai,login   only rules with one of these tags
    python rules_check.py --tags               every tag, with its number of rules
    python rules_check.py --show WS-01 LC-03   print only these rules, in full
    python rules_check.py --audit --tags login     short form: requirement and test only
    python rules_check.py --audit AC-01 AC-02      the same for named rules

What validation checks:
  * every rule has a well-formed, unique id, and one id prefix stays in one file;
  * every required field is there once and is not empty (legal files need more);
  * "Last checked" is a real YYYY-MM-DD date that is not in the future;
  * "Review every" is a number of days, at most 90 for legal rules and 180 for others;
  * every source is an http(s) URL;
  * a rule that is not fully verified says what is still open;
  * tags are lower case words with hyphens, separated by commas;
  * rule ids mentioned in any Markdown file exist, and retired ids are not used again;
  * relative links between the skill's Markdown files resolve.

Old rules are information, not an error. The exit code is 1 when validation fails, or when an
unknown rule or tag is named, and 0 otherwise. Needs only the Python standard library, 3.9+.
"""
import argparse
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urlparse

BASE_FIELDS = ["Tags", "Applies when", "Requirement", "Why", "Test", "Source",
               "Last checked", "Review every", "Status"]
LEGAL_FIELDS = ["Jurisdiction", "Threshold", "Lawyer"]
STATUSES = ("verified", "partly verified", "unverified")
MAX_REVIEW = {"legal": 90, "other": 180}

HEADING = re.compile(r"^###\s+(.*)$")
RULE_HEADING = re.compile(r"^([A-Z]{2}-\d{2}): (\S.*)$")
FIELD = re.compile(r"^- \*\*([^*]+):\*\*\s*(.*)$")
RULE_ID = re.compile(r"\b[A-Z]{2}-\d{2}\b")
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
RETIRED = re.compile(r"^- Retired: ([A-Z]{2}-\d{2})\b")


class Rule:
    def __init__(self, rule_id, title, path, line):
        self.id, self.title, self.path, self.line = rule_id, title, path, line
        self.fields = {}
        self.text = []

    @property
    def legal(self):
        return self.path.name.startswith("legal-")

    @property
    def tags(self):
        return [tag for tag in self.fields.get("Tags", "").split(", ") if tag]

    @property
    def last_checked(self):
        return parse_date(self.fields.get("Last checked", ""))

    @property
    def review_days(self):
        match = re.fullmatch(r"(\d+) days", self.fields.get("Review every", ""))
        return int(match.group(1)) if match else None


def parse_date(value):
    """Strict YYYY-MM-DD, or None. fromisoformat alone accepts more shapes on newer Pythons."""
    if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def rule_files(references):
    return sorted(p for p in references.glob("*.md")
                  if p.name.startswith(("rules-", "legal-")))


def parse_file(path):
    rules, errors, current = [], [], None
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        where = f"{path.name}:{number}"
        heading = HEADING.match(line)
        if heading:
            match = RULE_HEADING.match(heading.group(1))
            if not match:
                errors.append(f'{where}: heading is not "### XX-00: Title"')
                current = None
                continue
            current = Rule(match.group(1), match.group(2), path, number)
            current.text.append(line)
            rules.append(current)
            continue
        if re.match(r"^#{1,2}\s", line):
            current = None
            continue
        if current is None:
            continue
        current.text.append(line)
        field = FIELD.match(line)
        if field:
            name, value = field.group(1), field.group(2).strip()
            if name in current.fields:
                errors.append(f'{where}: {current.id} has the field "{name}" twice')
            current.fields[name] = value
        elif line.strip():
            errors.append(f"{where}: {current.id} has a line that is not a field")
    return rules, errors


def check_rule(rule, today):
    errors = []
    where = f"{rule.path.name}:{rule.line}: {rule.id}"
    required = BASE_FIELDS + (LEGAL_FIELDS if rule.legal else [])
    for name in required:
        if not rule.fields.get(name):
            errors.append(f'{where} is missing the field "{name}"')
    for name in rule.fields:
        if name not in BASE_FIELDS + LEGAL_FIELDS + ["Open"]:
            errors.append(f'{where} has an unknown field "{name}"')

    for tag in rule.tags:
        if not re.fullmatch(r"[a-z]+(-[a-z]+)*", tag):
            errors.append(f'{where} has a bad tag "{tag}"')

    if rule.fields.get("Last checked"):
        if rule.last_checked is None:
            errors.append(f'{where} has a bad date "{rule.fields["Last checked"]}", use YYYY-MM-DD')
        elif rule.last_checked > today:
            errors.append(f"{where} was last checked in the future ({rule.last_checked})")

    if rule.fields.get("Review every"):
        limit = MAX_REVIEW["legal" if rule.legal else "other"]
        if rule.review_days is None:
            errors.append(f'{where} needs "Review every" as a number of days, like "90 days"')
        elif not 1 <= rule.review_days <= limit:
            errors.append(f"{where} must be reviewed within {limit} days, not {rule.review_days}")

    if rule.fields.get("Source"):
        # Split on comma plus space only: some real addresses contain a comma.
        for source in rule.fields["Source"].split(", "):
            parts = urlparse(source.strip())
            if parts.scheme not in ("http", "https") or not parts.netloc or " " in source.strip():
                errors.append(f'{where} has a source that is not a URL: "{source}"')

    status = rule.fields.get("Status")
    if status and status not in STATUSES:
        errors.append(f'{where} has the status "{status}", use one of: {", ".join(STATUSES)}')
    if status in STATUSES[1:] and not rule.fields.get("Open"):
        errors.append(f'{where} is {status}, so it needs an "Open" field that says what is missing')
    return errors


def retired_ids(references):
    log = references / "changelog.md"
    if not log.is_file():
        return set()
    lines = log.read_text(encoding="utf-8").splitlines()
    return {m.group(1) for m in map(RETIRED.match, lines) if m}


def check_references(skill, known, retired):
    """Rule ids and relative links in every Markdown file of the skill."""
    errors = []
    prefixes = {i[:2] for i in known | retired}
    for path in sorted(skill.rglob("*.md")):
        in_code = False
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            where = f"{path.relative_to(skill).as_posix()}:{number}"
            if line.lstrip().startswith("```"):
                in_code = not in_code
                continue
            # Addresses hold look-alikes, so drop them before looking for ids.
            for rule_id in RULE_ID.findall(re.sub(r"https?://\S+", "", line)):
                if rule_id[:2] in prefixes and rule_id not in known:
                    if not (rule_id in retired and path.name == "changelog.md"):
                        errors.append(f"{where}: mentions {rule_id}, which does not exist")
            if in_code:
                continue
            for target in LINK.findall(line):
                if re.match(r"^[a-z][a-z0-9+.-]*:", target) or target.startswith("#"):
                    continue
                if not (path.parent / unquote(target.split("#")[0])).exists():
                    errors.append(f"{where}: link to a missing file: {target}")
    return errors


def load(skill, today):
    """Return (rules, errors) for the skill folder."""
    references = skill / "references"
    rules, errors, seen, prefix_file = [], [], {}, {}
    files = rule_files(references) if references.is_dir() else []
    if not files:
        return [], [f"no rule files found in {references}"]
    retired = retired_ids(references)
    for path in files:
        found, problems = parse_file(path)
        errors += problems
        if not found:
            errors.append(f"{path.name}: no rules in this file")
        for rule in found:
            where = f"{path.name}:{rule.line}"
            if rule.id in seen:
                first = seen[rule.id]
                errors.append(f"{where}: {rule.id} is already used in {first.path.name}:{first.line}")
            seen.setdefault(rule.id, rule)
            if rule.id in retired:
                errors.append(f"{where}: {rule.id} was retired, give the rule a new id")
            home = prefix_file.setdefault(rule.id[:2], path.name)
            if home != path.name:
                errors.append(f"{where}: the prefix {rule.id[:2]} belongs to {home}")
            errors += check_rule(rule, today)
        rules += found
    errors += check_references(skill, set(seen), retired)
    return rules, errors


def old_rules(rules, today, older_than=None):
    """Rules past their review time, or older than a given number of days, oldest first."""
    result = []
    for rule in rules:
        if rule.last_checked is None:
            continue
        age = (today - rule.last_checked).days
        limit = older_than if older_than is not None else rule.review_days
        if limit is not None and age > limit:
            result.append((age, rule))
    return sorted(result, key=lambda item: (-item[0], item[1].id))


def date_argument(value):
    parsed = parse_date(value)
    if parsed is None:
        raise argparse.ArgumentTypeError(f"not a YYYY-MM-DD date: {value}")
    return parsed


def days_argument(value):
    if not value.isdigit():
        raise argparse.ArgumentTypeError(f"not a number of days: {value}")
    return int(value)


def main(argv=None):
    # Windows consoles and pipes often default to a legacy code page.
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--skill", type=Path, default=Path(__file__).resolve().parent.parent,
                        help="the skill folder (default: the one this script is in)")
    parser.add_argument("--stale", action="store_true",
                        help="list rules past their own review time")
    parser.add_argument("--older-than", type=days_argument, metavar="DAYS",
                        help="list rules last checked more than DAYS days ago")
    parser.add_argument("--list", action="store_true", help="list rules")
    parser.add_argument("--show", nargs="+", metavar="ID", help="print these rules in full")
    parser.add_argument("--audit", nargs="*", metavar="ID",
                        help="print the requirement and test of these rules, or of --tags")
    parser.add_argument("--tags", nargs="?", const="", metavar="TAG,TAG",
                        help="choose rules by tag, or list the tags when none is given")
    parser.add_argument("--today", type=date_argument, default=date.today(),
                        help="use this date instead of today")
    args = parser.parse_args(argv)

    rules, errors = load(args.skill, args.today)
    by_id = {rule.id: rule for rule in rules}
    all_tags = sorted({tag for rule in rules for tag in rule.tags})
    wanted_tags = [tag for tag in re.split(r"[,\s]+", (args.tags or "").lower()) if tag]
    unknown = [f"tag {tag}" for tag in wanted_tags if tag not in all_tags]

    if args.tags == "" and not (args.list or args.show or args.audit is not None):
        for tag in all_tags:
            print(f"{tag}  {sum(tag in rule.tags for rule in rules)}")
        return 1 if errors else 0

    if args.show or args.audit is not None or wanted_tags:
        ids = [i.upper() for item in (args.show or args.audit or []) for i in item.split(",") if i]
        unknown += [f"rule {i}" for i in ids if i not in by_id]
        chosen = [by_id[i] for i in dict.fromkeys(ids) if i in by_id]
        chosen += [rule for rule in rules
                   if rule not in chosen and set(rule.tags) & set(wanted_tags)]
        if args.audit is not None and not ids and not wanted_tags:
            chosen = rules
        for rule in chosen:
            if args.show:
                print("\n".join(rule.text).strip() + "\n")
            elif args.audit is not None:
                print(f"{rule.id} {rule.title}\n  Must: {rule.fields.get('Requirement', '')}\n"
                      f"  Test: {rule.fields.get('Test', '')}\n")
            else:
                print(f"{rule.id}  {rule.title}  [{', '.join(rule.tags)}]")
        if unknown:
            print(f"unknown: {', '.join(unknown)}", file=sys.stderr)
        if errors:
            print(f"the rule files have {len(errors)} problem(s), run this script alone to see them",
                  file=sys.stderr)
        return 1 if unknown or errors else 0

    if args.list:
        for rule in rules:
            print(f"{rule.id}  {rule.title}  [{', '.join(rule.tags)}]")
        print()

    for problem in errors:
        print(f"ERROR {problem}")
    if errors:
        print(f"\n{len(errors)} problem(s) in {len(rules)} rules")
    else:
        files = len({rule.path for rule in rules})
        print(f"OK: {len(rules)} rules in {files} files")

    unsure = [rule for rule in rules if rule.fields.get("Status") in STATUSES[1:]]
    if unsure:
        print(f"\nNot fully verified ({len(unsure)}):")
        for rule in unsure:
            print(f"  {rule.id}  {rule.fields.get('Open', '')}")

    if args.stale or args.older_than is not None:
        old = old_rules(rules, args.today, args.older_than)
        limit = (f"last checked over {args.older_than} days ago"
                 if args.older_than is not None else "past their review time")
        print(f"\nRules {limit} ({len(old)}):")
        for age, rule in old:
            print(f"  {rule.id}  {rule.last_checked}  {age} days  {rule.title}  ({rule.path.name})")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
