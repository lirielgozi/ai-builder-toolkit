"""Tests for the install scripts, in temporary folders. Run: python tests/test_installers.py

On Windows it runs get.ps1 and install.ps1, and get.sh in Git Bash. On other
systems it runs get.sh and install.sh. It needs git and no network.
"""
import os
import shutil
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WINDOWS = os.name == "nt"
SKILLS = sorted(p.parent.name for p in ROOT.glob("skills/*/SKILL.md"))
MINE = "---\nname: argus\ndescription: mine\n---\nMy own agent.\n"


def bash():
    if not WINDOWS:
        return "bash"
    git = shutil.which("git")  # The bash of Windows itself would start Linux
    folders = list(Path(git).resolve().parents)[1:3] if git else []
    return next((str(f / "bin/bash.exe") for f in folders if (f / "bin/bash.exe").is_file()), None)


def shell_line(script, options):
    """The same options for both kinds of script: --dry-run turns into -DryRun."""
    if script.endswith(".sh"):
        return [bash(), (ROOT / script).as_posix(), *options]
    words = ["-" + "".join(w.title() for w in o[2:].split("-")) if o.startswith("--") else o for o in options]
    return ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ROOT / script), *words]


def remove(folder):
    def again(function, path, _):  # git makes read-only files
        os.chmod(path, stat.S_IWRITE)
        function(path)
    shutil.rmtree(folder, onerror=again)


class Case(unittest.TestCase):
    def setUp(self):
        self.base = Path(tempfile.mkdtemp(prefix="toolkit-")).resolve()
        self.addCleanup(remove, self.base)
        self.source = self.base / "source"
        for name in ("skills", "agents", "hooks"):
            shutil.copytree(ROOT / name, self.source / name, ignore=shutil.ignore_patterns("__pycache__"))
        for name in ("install.sh", "install.ps1"):
            shutil.copy(ROOT / name, self.source / name)
        self.git("init", "-q", "-b", "main")
        self.commit()
        self.config = self.base / "my config"
        self.agents = self.config / "agents"
        self.link = self.agents / "ai-engineer-toolkit"

    def git(self, *words):
        subprocess.run(["git", "-C", str(self.source), "-c", "user.name=t", "-c", "user.email=t@example.com",
                        "-c", "core.autocrlf=false", *words], check=True, capture_output=True)

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "x")

    def run_script(self, script, *options, ok=True):
        env = dict(os.environ, CLAUDE_CONFIG_DIR=str(self.config), AI_ENGINEER_TOOLKIT_REPO=str(self.source))
        done = subprocess.run(shell_line(script, options), env=env, cwd=self.base, stdin=subprocess.DEVNULL,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=300)
        text = done.stdout.decode("utf-8", "replace")
        self.assertEqual(done.returncode == 0, ok, text)
        return text

    def installed(self):
        skills = self.config / "skills"
        found = sorted(p.name for p in skills.iterdir() if (p / "SKILL.md").is_file()) if skills.is_dir() else []
        return found + (["agents"] if (self.link / "argus.md").is_file() and (self.link / "atlas.md").is_file() else [])

    def write_mine(self, name="mine.md"):
        self.agents.mkdir(parents=True, exist_ok=True)
        (self.agents / name).write_text(MINE, encoding="utf-8")

    def assert_mine(self, name="mine.md"):
        self.assertEqual((self.agents / name).read_text(encoding="utf-8"), MINE)


class Get(Case):
    """get.sh and get.ps1"""

    scripts = [s for s in ("get.sh", "get.ps1") if (s == "get.sh" and bash()) or (s == "get.ps1" and WINDOWS)]

    def each(self, test):
        for script in self.scripts:
            with self.subTest(script=script):
                test(script)
                if self.config.exists():
                    self.run_script(script, "--uninstall")
                    self.assertEqual(self.installed(), [])
                    self.assertFalse((self.config / "ai-engineer-toolkit").exists())
                    remove(self.config)

    def test_everything_then_update_then_one_part_less(self):
        def test(script):
            self.assertIn("agents", self.run_script(script, "--dry-run"))
            self.assertFalse(self.config.exists())
            self.run_script(script)
            self.assertEqual(self.installed(), SKILLS + ["agents"])
            listed = [line.split() for line in self.run_script(script, "--list").splitlines()]
            self.assertIn(["agents", "installed"], listed)
            with open(self.source / "agents/atlas.md", "a", encoding="utf-8") as file:
                file.write("\nNew line for %s.\n" % script)
            self.commit()
            self.run_script(script, "--update")
            self.assertIn("New line for " + script, (self.link / "atlas.md").read_text(encoding="utf-8"))
            self.run_script(script, "--uninstall", "--skill", "agents")
            self.assertEqual(self.installed(), SKILLS)
            self.run_script(script, "--update")
            self.assertEqual(self.installed(), SKILLS)
            self.run_script(script)
        self.each(test)

    def test_one_skill_brings_no_agents(self):
        def test(script):
            self.run_script(script, "--skill", "ui-craft")
            self.assertEqual(self.installed(), ["ui-craft"])
            self.run_script(script, "--update")
            self.assertEqual(self.installed(), ["ui-craft"])
            self.run_script(script, "--skill", "agents")
            self.assertEqual(self.installed(), ["ui-craft", "agents"])
        self.each(test)

    def test_an_agent_of_the_user_with_the_same_name(self):
        def test(script):
            self.write_mine()
            self.assertIn("nothing was installed", self.run_script(script, "--skill", "agents", ok=False))
            self.run_script(script, "--uninstall")
            self.assertIn("SKIPPED    agents", self.run_script(script))
            self.assertEqual(self.installed(), SKILLS)
            self.assertFalse(self.link.exists())
            self.assertIn("your own agent", self.run_script(script, "--list"))
            self.run_script(script, "--uninstall")
            self.assert_mine()
            self.assertEqual(self.installed(), [])
            (self.agents / "mine.md").unlink()
            self.run_script(script)
            self.write_mine()
            self.run_script(script, "--update")
            self.assertEqual(self.installed(), SKILLS + ["agents"])
            self.run_script(script, "--uninstall")
            self.assert_mine()
            self.run_script(script, "--uninstall")
        self.each(test)

    def test_a_folder_of_the_user_in_our_place(self):
        def test(script):
            self.link.mkdir(parents=True)
            (self.link / "notes.txt").write_text("mine", encoding="utf-8")
            self.assertIn("SKIPPED    agents", self.run_script(script))
            self.run_script(script, "--uninstall", "--skill", "agents", ok=False)
            self.run_script(script, "--uninstall")
            self.assertEqual((self.link / "notes.txt").read_text(encoding="utf-8"), "mine")
        self.each(test)


class Install(Case):
    """install.sh and install.ps1, from a clone"""

    script = "install.ps1" if WINDOWS else "install.sh"

    def test_link_and_copy(self):
        self.run_script(self.script)
        self.assertEqual(self.installed(), SKILLS + ["agents"])
        self.assertTrue(os.path.samefile(self.link / "argus.md", ROOT / "agents/argus.md"))
        self.run_script(self.script)
        self.run_script(self.script, "--skill", "agents")
        remove_links = [self.link] + [self.config / "skills" / name for name in SKILLS]
        for link in remove_links:
            os.rmdir(link) if WINDOWS else os.unlink(link)
        self.run_script(self.script, "--copy", "--skill", "agents")
        self.assertEqual(self.installed(), ["agents"])
        self.assertFalse(os.path.samefile(self.link / "argus.md", ROOT / "agents/argus.md"))
        self.assertTrue((ROOT / "agents/argus.md").is_file())

    def test_things_of_the_user_stay(self):
        self.write_mine()
        self.assertIn("REFUSED", self.run_script(self.script, "--force", ok=False))
        self.assert_mine()
        self.assertEqual(self.installed(), SKILLS)
        (self.agents / "mine.md").unlink()
        self.link.mkdir()
        (self.link / "notes.txt").write_text("mine", encoding="utf-8")
        self.assertIn("REFUSED", self.run_script(self.script, ok=False))
        self.run_script(self.script, "--force")
        self.assertEqual(self.installed(), SKILLS + ["agents"])
        self.assertEqual(len(list((self.config / "skills-backup").glob("agents-*/notes.txt"))), 1)


if __name__ == "__main__":
    unittest.main()
