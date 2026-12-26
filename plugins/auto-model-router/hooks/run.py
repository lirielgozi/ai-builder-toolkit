"""Starts one hook: run.py session-start | command | read | reminder.

Reads the hook payload from stdin and prints at most one JSON answer. Any error
means no answer, so a broken hook never stops the work. The first lines also
run on Python 2, which then gives up so that the next Python is tried.
"""
import sys

if sys.version_info < (3, 9):
    sys.exit(1)

import json  # noqa: E402
import os  # noqa: E402

SETTING = {
    "session-start": "session_rules",
    "read": "read_guard",
    "reminder": "reminders",
}


def is_on(name):
    """A hook is on unless the plugin option or AUTO_MODEL_ROUTER_OFF turns it off."""
    off = os.environ.get("AUTO_MODEL_ROUTER_OFF", "").replace(",", " ").lower().split()
    if "all" in off or name in off:
        return False
    value = os.environ.get("CLAUDE_PLUGIN_OPTION_" + name.upper(), "true")
    return value.strip().lower() not in ("false", "0", "no", "off")


def answer(event, payload):
    if not isinstance(payload, dict):
        return None
    if event == "command":
        import command_guard
        import safety_guard
        import common
        if common.own_agent(payload):
            return safety_guard.check(payload) if is_on("agent_safety") else None
        if common.is_main(payload) and is_on("reminders"):
            import reminder
            reminder.break_run(payload)
        return command_guard.check(payload) if is_on("command_guard") else None
    if event not in SETTING or not is_on(SETTING[event]):
        return None
    if event == "session-start":
        import session_start
        return session_start.check(payload)
    if event == "read":
        import read_guard
        return read_guard.check(payload)
    import reminder
    return reminder.check(payload)


def main():
    try:
        payload = json.loads(sys.stdin.buffer.read().decode("utf-8", "replace"))
        result = answer(sys.argv[1], payload)
        if result:
            sys.stdout.write(json.dumps(result))
            sys.stdout.flush()
    except BaseException:  # A hook of this plugin always fails open
        pass


if __name__ == "__main__":
    main()
