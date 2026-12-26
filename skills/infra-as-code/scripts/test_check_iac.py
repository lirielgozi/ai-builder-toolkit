#!/usr/bin/env python3
"""Tests for check_iac.py. Run: python test_check_iac.py

Builds a deliberately bad repository in a temporary folder and expects every rule to fire, then
checks that the starter in templates/ gives no findings. Needs git. Standard library only.
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "check_iac.py"
sys.path.insert(0, str(HERE))
import check_iac  # noqa: E402

BAD = {
    "terraform/prod/main.tf": '''
terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0"
    }
  }
  backend "s3" {
    bucket         = "111122223333-tf-state"
    key            = "app/prod.tfstate"
    region         = "us-west-2"
    dynamodb_table = "locks"
  }
}

provider "aws" {
  region = "us-west-2"
}

module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.0.0"
}

resource "aws_security_group" "web" {
  description = "an open bracket ( in a string must not hide the rest"
  ingress {
    from_port = 20
    to_port   = 25
    protocol  = "tcp"
    cidr_blocks = [
      "0.0.0.0/0",
    ]
  }
}

resource "aws_db_instance" "main" {
  name     = "db-${terraform.workspace}"
  password = var.db_password
}
''',
    # Same state key as prod
    "terraform/stage/main.tf": '''
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
  backend "s3" {
    bucket       = "111122223333-tf-state"
    key          = "app/prod.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
''',
    "terraform/local/main.tf": 'resource "null_resource" "x" {}\n',
    "terraform/modules/db/main.tf": '''
variable "db_password" {
  default = "not-a-real-one"
}
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}
''',
    "terraform/prod/terraform.tfstate": "{}\n",
    "terraform/prod/tfplan": "x\n",
    ".github/workflows/deploy.yml": '''
jobs:
  apply:
    steps:
      - uses: actions/checkout@v7
      - run: tofu apply -auto-approve
        env:
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
''',
}


def write(folder, files):
    for name, text in files.items():
        path = Path(folder, name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")


def run(folder, *args):
    done = subprocess.run([sys.executable, str(SCRIPT), str(folder), *args],
                          capture_output=True, encoding="utf-8")
    return done.returncode, done.stdout


def rules_for(files):
    with tempfile.TemporaryDirectory() as folder:
        write(folder, files)
        return {(f["rule"], f["path"], f["line"]) for f in check_iac.Check(Path(folder)).run()}


class BadRepository(unittest.TestCase):
    def test_every_rule_fires(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, BAD)
            subprocess.run(["git", "init", "-q", folder], check=True)
            subprocess.run(["git", "-C", folder, "add", "-A"], check=True, capture_output=True)
            code, out = run(folder, "--json")
        result = json.loads(out)
        self.assertEqual(code, 1)
        self.assertEqual(sorted(set(check_iac.RULES) - {f["rule"] for f in result["findings"]}), [])
        self.assertNotIn("not-a-real-one", out)


class Starter(unittest.TestCase):
    def test_templates_are_clean(self):
        code, out = run(HERE.parent / "templates", "--strict")
        self.assertEqual(code, 0, out)


class SingleRules(unittest.TestCase):
    def sg(self, body):
        found = rules_for({"modules/a/main.tf": body})
        return [line for rule, _, line in found if rule == "IAC005"]

    def test_web_port_and_closed_ssh_are_fine(self):
        self.assertEqual(self.sg('''resource "aws_vpc_security_group_ingress_rule" "web" {
  cidr_ipv4   = "0.0.0.0/0"
  from_port   = 443
  to_port     = 443
  ip_protocol = "tcp"
}
resource "aws_vpc_security_group_ingress_rule" "ssh" {
  cidr_ipv4   = "10.0.0.0/16"
  from_port   = 22
  to_port     = 22
  ip_protocol = "tcp"
}
resource "aws_vpc_security_group_egress_rule" "out" {
  cidr_ipv4   = "0.0.0.0/0"
  ip_protocol = "-1"
}
'''), [])

    def test_all_protocols_and_ipv6(self):
        self.assertEqual(self.sg('''resource "aws_vpc_security_group_ingress_rule" "all" {
  cidr_ipv6   = "::/0"
  ip_protocol = "-1"
}
'''), [2])

    def test_comment_is_not_code_and_ignore_needs_a_reason(self):
        rule = '''resource "aws_vpc_security_group_ingress_rule" "ssh" {
  %s
  cidr_ipv4   = "0.0.0.0/0"
  from_port   = 22
  to_port     = 22
  ip_protocol = "tcp"
}
'''
        self.assertEqual(self.sg("/*\n" + rule % "" + "*/\n"), [])
        self.assertEqual(self.sg(rule % "# check-iac:ignore IAC005"), [3])
        self.assertEqual(self.sg(rule % "# check-iac:ignore IAC005 lab without data"), [])

    def test_heredoc_with_braces_does_not_hide_later_blocks(self):
        found = rules_for({"modules/a/main.tf": '''locals {
  text = <<-EOT
    { ( [ "
  EOT
}
resource "aws_s3_bucket" "x" {}
'''})
        self.assertIn(("IAC015", "modules/a/main.tf", 6), found)

    def test_own_git_module_at_a_ref_is_fine(self):
        base = 'module "a" {\n  source = "git::https://example.com/modules.git//queue%s"\n}\n'
        self.assertNotIn("IAC007", {r for r, _, _ in rules_for({"prod/main.tf": base % "?ref=v1.2.0"})})
        self.assertIn("IAC007", {r for r, _, _ in rules_for({"prod/main.tf": base % ""})})

    def test_folder_without_code(self):
        with tempfile.TemporaryDirectory() as folder:
            self.assertEqual(run(folder)[0], 2)


if __name__ == "__main__":
    unittest.main()
