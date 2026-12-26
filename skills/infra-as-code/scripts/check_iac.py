#!/usr/bin/env python3
"""Check the structure of a repository's OpenTofu or Terraform code.

    python check_iac.py                     check the repository in the current folder
    python check_iac.py path/to/repo        check another one
    python check_iac.py --json              machine readable output
    python check_iac.py --strict            warnings also give exit code 1
    python check_iac.py --list-rules        every rule, with its level

It only reads files. It never runs tofu, terraform or aws, and never prints a secret it finds.

How it sees a repository: a folder with .tf files is a module when one of its parent folders is
called "modules", and a root otherwise. Folders called tests or examples are skipped.

It matches text and simple block structure. It does not evaluate expressions, so a port or an
address that comes from a variable is not judged. It is a first look, not a security scanner:
run one of those as well. Zero findings do not mean that the code is safe.

To accept a finding on purpose, put this comment on the line above it or on the line itself,
with a reason:   # check-iac:ignore IAC005 the office has no other way in

Exit codes: 0 no errors, 1 errors (or warnings with --strict), 2 the check could not run.
Python 3.9 or later, standard library only.
"""
import argparse
import json
import os
import re
import subprocess
import sys
from functools import lru_cache
from pathlib import Path, PurePosixPath

ERROR, WARNING = "error", "warning"

RULES = {
    "IAC001": (ERROR, "Every root commits its .terraform.lock.hcl"),
    "IAC002": (ERROR, "Every root keeps its state in a remote S3 backend"),
    "IAC003": (ERROR, "The S3 backend has use_lockfile = true"),
    "IAC004": (WARNING, "The S3 backend has encrypt = true"),
    "IAC005": (ERROR, "Admin and database ports are not open to the whole internet"),
    "IAC006": (ERROR, "No state, plan, variable values or .terraform folder in git"),
    "IAC007": (ERROR, "Modules are our own: a relative path, or our git repository at a fixed ref"),
    "IAC008": (WARNING, "Versions: required_version of 1.10 or later, and a constraint on every provider"),
    "IAC009": (WARNING, "Roots cap the provider version, modules only set a minimum"),
    "IAC010": (WARNING, "Every variable has a type and a description"),
    "IAC011": (WARNING, "A module with variables validates at least one of them"),
    "IAC012": (WARNING, "The AWS provider sets default_tags"),
    "IAC013": (ERROR, "No secret has a default value or is written in the code"),
    "IAC014": (WARNING, "No resource or data source that puts a secret into state"),
    "IAC015": (WARNING, "Resources that hold data are protected from deletion"),
    "IAC016": (ERROR, "Two roots never share one state key"),
    "IAC017": (WARNING, "Environments are folders, not workspaces"),
    "IAC018": (WARNING, "GitHub Actions that run tofu or terraform are pinned to a full commit SHA"),
    "IAC019": (ERROR, "Nothing applies without a saved plan (-auto-approve)"),
    "IAC020": (WARNING, "CI uses short-lived credentials, not stored AWS keys"),
    "IAC021": (WARNING, ".gitignore covers state, plans, variable values and .terraform"),
}

SKIP_DIRS = {".git", ".terraform", "node_modules", ".venv", "venv", "__pycache__"}
NOT_CHECKED = {"tests", "examples"}
WORLD = re.compile(r'"(?:0\.0\.0\.0/0|::/0)"')
ADMIN_PORTS = {22: "SSH", 3389: "remote desktop", 5432: "PostgreSQL", 3306: "MySQL",
               1433: "SQL Server", 1521: "Oracle", 6379: "Redis", 27017: "MongoDB",
               9200: "OpenSearch", 11211: "Memcached", 2375: "Docker", 5985: "WinRM",
               5986: "WinRM"}
SECRET_NAME = re.compile(r"(password|passwd|secret|token|api_?key|private_?key|access_?key)", re.I)
# A name such as secret_arn or token_ttl points at a secret, or is about one. It is not one.
NOT_SECRET = re.compile(r"(_arn|_arns|_name|_names|_id|_ids|_path|_ttl|_days|_length|_version|_url)$", re.I)
AWS_KEY = re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b")
PROTECT = {
    "aws_s3_bucket": (), "aws_kms_key": (),
    "aws_db_instance": ("deletion_protection",), "aws_rds_cluster": ("deletion_protection",),
    "aws_dynamodb_table": ("deletion_protection_enabled",), "aws_efs_file_system": (),
    "aws_route53_zone": (), "aws_cognito_user_pool": ("deletion_protection",),
}


class Block:
    """One HCL block: its type, labels, body and place in the file."""

    def __init__(self, kind, labels, body, line, path):
        self.kind, self.labels, self.body, self.line, self.path = kind, labels, body, line, path
        self._children = None

    @property
    def children(self):
        if self._children is None:
            self._children = parse_blocks(self.body, self.path, self.line)
        return self._children

    def find(self, kind):
        return [b for b in self.children if b.kind == kind]

    def attr(self, name):
        """Text of an argument set directly in this block, or None."""
        match = re.search(r"^[ \t]*" + re.escape(name) + r"[ \t]*=(?!=)[ \t]*(.+?)[ \t]*$",
                          own_text(self.body), re.M)
        return match.group(1) if match else None

    def attr_line(self, name):
        match = re.search(r"^[ \t]*" + re.escape(name) + r"[ \t]*=(?!=)", own_text(self.body), re.M)
        return self.line + self.body.count("\n", 0, match.start()) if match else self.line


def blank(text):
    return re.sub(r"[^\n]", " ", text)


def skip_string(text, i):
    """Index just after the quoted string that starts at i. Understands nested ${ "..." }."""
    i += 1
    while i < len(text):
        c = text[i]
        if c == "\\":
            i += 2
            continue
        if c == '"' or c == "\n":
            return i + 1
        if text.startswith(("${", "%{"), i) and text[i - 1] not in "$%":
            depth, i = 1, i + 2
            while i < len(text) and depth:
                if text[i] == '"':
                    i = skip_string(text, i)
                    continue
                depth += {"{": 1, "}": -1}.get(text[i], 0)
                i += 1
            continue
        i += 1
    return i


def clean(text):
    """Blank out comments and heredoc bodies, keeping every line where it was."""
    out, i = [], 0
    heredoc = re.compile(r"<<-?[ \t]*([A-Za-z_][\w-]*)[ \t]*\n")
    while i < len(text):
        c = text[i]
        if c == '"':
            end = skip_string(text, i)
            out.append(text[i:end])
        elif c == "#" or text.startswith("//", i):
            end = text.find("\n", i)
            end = len(text) if end < 0 else end
            out.append(blank(text[i:end]))
        elif text.startswith("/*", i):
            end = text.find("*/", i)
            end = len(text) if end < 0 else end + 2
            out.append(blank(text[i:end]))
        elif c == "<" and heredoc.match(text, i):
            match = heredoc.match(text, i)
            close = re.compile(r"^[ \t]*" + re.escape(match.group(1)) + r"[ \t]*$", re.M)
            found = close.search(text, match.end())
            end = found.end() if found else len(text)
            out.append('""' + blank(text[i + 2:end]))
        else:
            end = i + 1
            out.append(c)
        i = end
    return "".join(out)


@lru_cache(maxsize=None)
def mask(text):
    """Same length, with the inside of every string replaced, so brackets in strings do not count."""
    out, i = [], 0
    while i < len(text):
        if text[i] == '"':
            end = skip_string(text, i)
            out.append('"' + re.sub(r"[^\n]", "_", text[i + 1:end - 1]) + text[end - 1:end])
            i = end
        else:
            out.append(text[i])
            i += 1
    return "".join(out)


def matching(text, i):
    """Index of the bracket that closes the one at i."""
    text = mask(text)
    pairs, depth = {"{": 1, "[": 1, "(": 1, "}": -1, "]": -1, ")": -1}, 0
    while i < len(text):
        depth += pairs.get(text[i], 0)
        if depth == 0:
            return i
        i += 1
    return len(text)


BLOCK = re.compile(r'^[ \t]*([A-Za-z_][\w-]*)((?:[ \t]+(?:"[^"\n]*"|[A-Za-z_][\w-]*))*)[ \t]*\{', re.M)


def parse_blocks(text, path, first_line=1):
    """Blocks at the top level of cleaned text. Maps (name = {) are not blocks."""
    found, pos, shape = [], 0, mask(text)
    while True:
        match = BLOCK.search(shape, pos)
        if not match:
            return found
        # Skip a match that sits inside a list or map which opened earlier
        opening = re.compile(r"=[ \t]*[^\n]*?([\[{(])")
        earlier = opening.search(shape, pos, match.start())
        if earlier:
            end = matching(text, earlier.start(1))
            if end > match.start():
                pos = end + 1
                continue
            pos = end
            continue
        start = match.end() - 1
        end = matching(text, start)
        labels = re.findall(r'"([^"\n]*)"|([A-Za-z_][\w-]*)', text[match.start(2):match.end(2)])
        found.append(Block(match.group(1), [a or b for a, b in labels], text[start + 1:end],
                           first_line + text.count("\n", 0, start), path))
        pos = end + 1


def own_text(body):
    """The body with everything inside nested blocks blanked, so only its own arguments stay."""
    out, pos = [], 0
    for match in BLOCK.finditer(mask(body)):
        if match.start() < pos:
            continue
        start = match.end() - 1
        end = matching(body, start)
        out.append(body[pos:start])
        out.append(blank(body[start:end + 1]))
        pos = end + 1
    out.append(body[pos:])
    return "".join(out)


def unquote(value):
    match = re.fullmatch(r'"([^"]*)"', (value or "").strip())
    return match.group(1) if match else None


class Check:
    def __init__(self, repo):
        self.repo = repo
        self.findings = []
        self.lines = {}
        self.in_git, self.files = self.list_files()

    # --- files ---

    def git(self, *args):
        try:
            done = subprocess.run(["git", "-C", str(self.repo), *args], capture_output=True,
                                  encoding="utf-8", errors="replace", timeout=60)
        except (OSError, subprocess.TimeoutExpired):
            return None
        return done.stdout if done.returncode == 0 else None

    def list_files(self):
        """Files git knows or would add. Without git, every file outside the usual tool folders."""
        listed = self.git("ls-files", "-z", "--cached", "--others", "--exclude-standard")
        if listed is not None and self.git("rev-parse", "--show-toplevel") is not None:
            names = sorted({n for n in listed.split("\0") if n and (self.repo / n).is_file()})
            return True, names
        names = []
        for base, dirs, files in os.walk(self.repo):
            dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
            names += [Path(base, f).relative_to(self.repo).as_posix() for f in files]
        return False, sorted(names)

    def read(self, name):
        text = (self.repo / name).read_text(encoding="utf-8-sig", errors="replace")
        text = text.replace("\r\n", "\n")
        self.lines[name] = text.split("\n")
        return text

    def add(self, rule, path, line, message, level=None):
        lines = self.lines.get(path, [])
        for number in (line, line - 1):
            if line and 0 < number <= len(lines):
                marker = re.search(r"check-iac:ignore\s+([A-Z0-9, ]+?)\s+\S", lines[number - 1])
                if marker and rule in re.split(r"[, ]+", marker.group(1)):
                    return
        self.findings.append({"rule": rule, "level": level or RULES[rule][0], "path": path,
                              "line": line, "message": message})

    # --- run ---

    def run(self):
        folders = {}
        for name in self.files:
            path = PurePosixPath(name)
            parts = set(path.parts[:-1])
            if path.suffix not in (".tf", ".tofu") or parts & (NOT_CHECKED | SKIP_DIRS):
                continue
            folders.setdefault(str(path.parent), []).append(name)
        self.roots, self.modules = [], []
        keys = {}
        for folder, names in sorted(folders.items()):
            is_module = "modules" in PurePosixPath(folder).parts
            (self.modules if is_module else self.roots).append(folder)
            blocks = []
            for name in names:
                text = clean(self.read(name))
                blocks += parse_blocks(text, name)
                self.check_text(name, text)
            self.check_versions(folder, names, blocks, is_module)
            self.check_blocks(blocks, is_module)
            if is_module:
                self.check_validation(names, blocks)
            else:
                self.check_root(folder, names, blocks, keys)
        self.check_tracked()
        self.check_gitignore()
        self.check_pipelines()
        self.findings.sort(key=lambda f: (f["level"] != ERROR, f["rule"], f["path"], f["line"]))
        return self.findings

    def check_text(self, name, text):
        for match in re.finditer(r"\b(?:terraform|tofu)\.workspace\b", text):
            self.add("IAC017", name, text.count("\n", 0, match.start()) + 1,
                     "Uses the workspace name. Give each environment its own folder and state")
        for match in AWS_KEY.finditer(text):
            self.add("IAC013", name, text.count("\n", 0, match.start()) + 1,
                     "Looks like an AWS access key. If it is real, replace the key now")

    def check_root(self, folder, names, blocks, keys):
        lock = f"{folder}/.terraform.lock.hcl" if folder != "." else ".terraform.lock.hcl"
        if lock not in self.files:
            here = (self.repo / lock).is_file()
            why = "exists but git ignores it" if here and self.in_git else "is missing"
            self.add("IAC001", folder, 0, f".terraform.lock.hcl {why}. Run init and commit the file")
        first = next((n for n in names if n.endswith("main.tf")), names[0])
        backends = [b for t in blocks if t.kind == "terraform" for b in t.find("backend")
                    if not re.search(r"(^|/|_)override\.(tf|tofu)$", b.path)]
        if not backends:
            if not any(t.find("cloud") for t in blocks if t.kind == "terraform"):
                self.add("IAC002", first, 0, f"The root {folder} has no backend, so its state is a local file")
            return
        backend = backends[0]
        kind = backend.labels[0] if backend.labels else "?"
        if kind != "s3":
            self.add("IAC002", backend.path, backend.line, f'The backend is "{kind}", not s3')
            return
        if backend.attr("use_lockfile") != "true":
            extra = " DynamoDB locking alone is deprecated in Terraform." if backend.attr("dynamodb_table") else ""
            self.add("IAC003", backend.path, backend.line,
                     "No use_lockfile = true, so two runs can overwrite each other." + extra)
        if backend.attr("encrypt") != "true":
            self.add("IAC004", backend.path, backend.line, "No encrypt = true in the backend")
        key = unquote(backend.attr("key"))
        if key:
            place = (unquote(backend.attr("bucket")), key)
            if place in keys:
                self.add("IAC016", backend.path, backend.attr_line("key"),
                         f"State key {key} is also used by {keys[place]}")
            else:
                keys[place] = backend.path

    def check_versions(self, folder, names, blocks, is_module):
        settings = [b for b in blocks if b.kind == "terraform"]
        where = next((n for n in names if re.search(r"(versions|providers)\.(tf|tofu)$", n)), names[0])
        required = next(((b, b.attr("required_version")) for b in settings if b.attr("required_version")), None)
        if not required:
            self.add("IAC008", where, 0, f"{folder} has no required_version")
        else:
            block, text = required
            lowest = re.search(r"(?:>=|~>|=)?\s*v?(\d+)\.(\d+)", text)
            if lowest and "<" not in text[:lowest.start() + 1] and \
                    (int(lowest.group(1)), int(lowest.group(2))) < (1, 10):
                self.add("IAC008", block.path, block.attr_line("required_version"),
                         f"required_version {text} allows versions without S3 locking. Use >= 1.11")
        declared = {}
        for block in settings:
            for req in block.find("required_providers"):
                for match in re.finditer(r"^[ \t]*([\w-]+)[ \t]*=[ \t]*(\{|\")", req.body, re.M):
                    if match.group(2) == "{":
                        start = match.end() - 1
                        body = req.body[start + 1:matching(req.body, start)]
                        found = re.search(r'version[ \t]*=[ \t]*"([^"]*)"', body)
                    elif match.group(1) in ("source", "version"):
                        continue
                    else:
                        found = re.search(r'"([^"]*)"', req.body[match.end() - 1:])
                    line = req.line + req.body.count("\n", 0, match.start(1))
                    declared[match.group(1)] = (found.group(1) if found else None, req.path, line)
        for provider, (version, path, line) in sorted(declared.items()):
            if not version:
                self.add("IAC008", path, line, f"Provider {provider} has no version")
            elif is_module and ("~>" in version or "<" in version):
                self.add("IAC009", path, line,
                         f'Provider {provider} is capped at "{version}" inside a module. Use >= here')
            elif not is_module and not re.search(r"~>|<|^\s*=?\s*\d", version):
                self.add("IAC009", path, line,
                         f'Provider {provider} "{version}" has no upper limit in a root. Use ~>')
        used = {b.labels[0].split("_")[0] for b in blocks if b.kind in ("resource", "data") and b.labels}
        used |= {b.labels[0] for b in blocks if b.kind == "provider" and b.labels}
        for provider in sorted(used - set(declared) - {"terraform"}):
            self.add("IAC008", where, 0, f"{folder} uses provider {provider} without a version in required_providers")

    def check_validation(self, names, blocks):
        variables = [b for b in blocks if b.kind == "variable"]
        if variables and not any(v.find("validation") for v in variables):
            self.add("IAC011", variables[0].path, variables[0].line,
                     f"None of the {len(variables)} variables of this module has a validation block")

    def check_blocks(self, blocks, is_module):
        for b in blocks:
            if b.kind == "module":
                self.check_module(b)
            elif b.kind == "variable":
                self.check_variable(b)
            elif b.kind == "provider" and b.labels[:1] == ["aws"]:
                if not b.find("default_tags"):
                    self.add("IAC012", b.path, b.line, "The aws provider has no default_tags")
                for key in ("access_key", "secret_key"):
                    if unquote(b.attr(key)):
                        self.add("IAC013", b.path, b.attr_line(key), f"{key} is written in the code")
            elif b.kind == "resource" and len(b.labels) == 2:
                self.check_resource(b)
            elif b.kind == "data" and b.labels[:1] in (["aws_ssm_parameter"], ["aws_secretsmanager_secret_version"],
                                                       ["aws_secretsmanager_random_password"]):
                self.add("IAC014", b.path, b.line,
                         f"data {b.labels[0]} copies the value into state. Pass the name on, or use an ephemeral block")

    def check_module(self, b):
        source = unquote(b.attr("source"))
        line = b.attr_line("source")
        if source is None or source.startswith(("./", "../")):
            return
        name = b.labels[0] if b.labels else "?"
        if source.startswith(("git::", "git@", "github.com/", "bitbucket.org/")):
            ref = re.search(r"[?&]ref=([^&]+)", source)
            if not ref or ref.group(1) in ("main", "master", "HEAD"):
                self.add("IAC007", b.path, line, f"Module {name} comes from git without a fixed ref")
        else:
            self.add("IAC007", b.path, line,
                     f"Module {name} comes from {source}. Write our own module and call it by relative path")

    def check_variable(self, b):
        name = b.labels[0] if b.labels else "?"
        missing = [a for a in ("type", "description") if b.attr(a) is None]
        if missing:
            self.add("IAC010", b.path, b.line, f"Variable {name} has no {' and no '.join(missing)}")
        default = b.attr("default")
        if SECRET_NAME.search(name) and not NOT_SECRET.search(name) and unquote(default):
            self.add("IAC013", b.path, b.attr_line("default"),
                     f"Variable {name} looks like a secret and has a default value")
        if re.search(r"ssh|admin|rdp|bastion|management", name, re.I) and WORLD.search(default or ""):
            self.add("IAC005", b.path, b.attr_line("default"), f"Variable {name} is open to the internet by default")

    def check_resource(self, b):
        kind, name = b.labels
        rules = []
        if kind in ("aws_security_group", "aws_default_security_group"):
            rules = b.find("ingress")
        elif kind == "aws_vpc_security_group_ingress_rule":
            rules = [b]
        elif kind == "aws_security_group_rule" and unquote(b.attr("type")) == "ingress":
            rules = [b]
        for rule in rules:
            self.check_ingress(rule, name)
        if kind in ("tls_private_key", "aws_iam_access_key", "random_password"):
            self.add("IAC014", b.path, b.line, f"{kind} {name} keeps a secret in state as plain text")
        elif kind == "aws_ssm_parameter" and unquote(b.attr("type")) == "SecureString" and b.attr("value"):
            self.add("IAC014", b.path, b.attr_line("value"),
                     f"The value of SecureString {name} is stored in state. Create it outside, or use value_wo")
        elif kind == "aws_secretsmanager_secret_version" and b.attr("secret_string"):
            self.add("IAC014", b.path, b.attr_line("secret_string"),
                     f"The value of {name} is stored in state. Create it outside, or use secret_string_wo")
        for key in ("password", "master_password"):
            if b.attr(key):
                level = ERROR if unquote(b.attr(key)) and "${" not in b.attr(key) else WARNING
                self.add("IAC013" if level == ERROR else "IAC014", b.path, b.attr_line(key),
                         f"{kind} {name} takes {key}, which ends up in state")
        if kind in PROTECT:
            kept = any(life.attr("prevent_destroy") not in (None, "false") for life in b.find("lifecycle"))
            kept = kept or any(b.attr(a) not in (None, "false", '"INACTIVE"') for a in PROTECT[kind])
            if not kept:
                self.add("IAC015", b.path, b.line, f"{kind} {name} holds data and nothing stops its deletion")

    def check_ingress(self, rule, name):
        open_line = next((rule.attr_line(a) for a in ("cidr_blocks", "ipv6_cidr_blocks", "cidr_ipv4", "cidr_ipv6")
                          if WORLD.search(self.value(rule, a))), None)
        if open_line is None:
            return
        protocol = unquote(rule.attr("protocol") or rule.attr("ip_protocol") or "") or ""
        ports = [rule.attr("from_port"), rule.attr("to_port")]
        if protocol in ("-1", "all"):
            self.add("IAC005", rule.path, open_line, f"Security group {name} opens every port to the internet")
            return
        if protocol.startswith("icmp") or not all(p and p.strip('"').isdigit() for p in ports):
            return
        low, high = (int(p.strip('"')) for p in ports)
        hit = [f"{port} ({what})" for port, what in sorted(ADMIN_PORTS.items()) if low <= port <= high]
        if hit:
            self.add("IAC005", rule.path, open_line,
                     f"Security group {name} opens {', '.join(hit[:3])}{' and more' if len(hit) > 3 else ''} "
                     "to the internet. Use Session Manager or a private network")

    @staticmethod
    def value(block, name):
        """Like attr, but follows a list over several lines."""
        text = own_text(block.body)
        match = re.search(r"^[ \t]*" + name + r"[ \t]*=[ \t]*", text, re.M)
        if not match:
            return ""
        if text[match.end():match.end() + 1] == "[":
            return text[match.end():matching(text, match.end()) + 1]
        return text[match.end():].split("\n", 1)[0]

    def check_tracked(self):
        if not self.in_git:
            return
        for name in (self.git("ls-files", "-z") or "").split("\0"):
            base = PurePosixPath(name).name
            if not name or re.search(r"example|sample|template", base):
                continue
            if ".terraform" in PurePosixPath(name).parts[:-1]:
                what = "part of the .terraform folder"
            elif re.search(r"\.tfstate(\.|$)", base):
                what = "a state file"
            elif re.search(r"^tfplan(\.|$)|\.tfplan$", base):
                what = "a saved plan"
            elif re.search(r"\.tfvars(\.json)?$", base):
                what = "a file with variable values"
            elif re.fullmatch(r"\.env(\..+)?", base):
                what = "a .env file"
            else:
                continue
            self.add("IAC006", name, 0, f"Git tracks {what}. Remove it, and replace any secret it ever held")

    def check_gitignore(self):
        if not self.roots:
            return
        ignore = [n for n in self.files if PurePosixPath(n).name == ".gitignore"]
        text = "\n".join(self.read(n) for n in ignore)
        lines = [l.strip() for l in text.split("\n") if l.strip() and not l.strip().startswith("#")]
        wanted = {".terraform/": r"\.terraform(/|/\*|/\*\*)?$", "*.tfstate": r"\*\.tfstate(\*|\.\*)?$",
                  "tfplan": r"tfplan\*?$", "*.tfvars": r"\*\.tfvars$"}
        missing = [name for name, rx in wanted.items() if not any(re.search(rx, l) for l in lines)]
        if missing:
            self.add("IAC021", ignore[0] if ignore else ".gitignore", 0, "Not ignored: " + ", ".join(missing))

    def check_pipelines(self):
        for name in self.files:
            path = PurePosixPath(name)
            workflow = ".github/workflows/" in name and path.suffix in (".yml", ".yaml")
            script = path.suffix in (".sh", ".ps1", ".yml", ".yaml") or path.name in ("Makefile", "Jenkinsfile", "justfile")
            if not script or set(path.parts[:-1]) & SKIP_DIRS:
                continue
            text = self.read(name)
            if not re.search(r"\b(tofu|terraform)\b", text):
                continue
            for number, line in enumerate(text.split("\n"), 1):
                if line.lstrip().startswith("#"):
                    continue
                if re.search(r"\b(apply|destroy)\b.*-auto-approve", line):
                    self.add("IAC019", name, number, "Runs with -auto-approve. Save a plan, read it, apply that file")
                if not workflow:
                    continue
                used = re.search(r"\buses:\s*[\"']?([^\s\"'#]+)", line)
                if used and not used.group(1).startswith("./") and \
                        not re.search(r"@[0-9a-f]{40}$|@sha256:[0-9a-f]{64}$", used.group(1)):
                    self.add("IAC018", name, number, f"{used.group(1)} is not pinned to a full commit SHA")
                if re.search(r"secrets\.\w*(AWS_SECRET|SECRET_ACCESS_KEY)", line, re.I):
                    self.add("IAC020", name, number, "Uses a stored AWS key. Assume a role through OIDC")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("repo", nargs="?", default=".", type=Path, help="folder to check (default: here)")
    parser.add_argument("--json", action="store_true", help="print the result as JSON")
    parser.add_argument("--strict", action="store_true", help="exit with 1 on warnings too")
    parser.add_argument("--list-rules", action="store_true", help="print every rule and stop")
    args = parser.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if args.list_rules:
        for rule, (level, text) in RULES.items():
            print(f"{rule}  {level:<7}  {text}")
        return 0
    if not args.repo.is_dir():
        print(f"Not a folder: {args.repo}", file=sys.stderr)
        return 2
    check = Check(args.repo.resolve())
    findings = check.run()
    if not check.roots and not check.modules:
        print("No .tf files found, so nothing was checked.", file=sys.stderr)
        return 2
    errors = sum(f["level"] == ERROR for f in findings)
    warnings = len(findings) - errors
    if args.json:
        print(json.dumps({"roots": check.roots, "modules": check.modules, "git": check.in_git,
                          "errors": errors, "warnings": warnings, "findings": findings}, indent=2))
    else:
        for f in findings:
            place = f["path"] + (f":{f['line']}" if f["line"] else "")
            print(f"{f['level'].upper():<7}  {f['rule']}  {place}\n         {f['message']}")
        if findings:
            print()
        print(f"{len(check.roots)} roots and {len(check.modules)} modules checked: "
              f"{errors} errors, {warnings} warnings")
        if not check.in_git:
            print("Not a git repository, so committed state and plans (IAC006) could not be checked.")
    return 1 if errors or (args.strict and warnings) else 0


if __name__ == "__main__":
    sys.exit(main())
