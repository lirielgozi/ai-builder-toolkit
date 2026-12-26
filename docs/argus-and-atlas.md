# argus and atlas

**Get more out of your Claude subscription.**<br>
Two agents on cheaper models do the long work, and only a short report comes back to your main conversation.

Every step in a conversation sends the whole conversation again. A long log or a noisy build is paid for once
when it arrives and again with every step after it. In a separate agent, that output stays out of your way.

Both agents and their instructions come with the `toolkit` plugin. There is nothing else to install. In Claude Code
they are called `toolkit:argus` and `toolkit:atlas`. The terminal scripts install them too, as `argus` and `atlas`, but
without the hooks below.

## The agents

| Agent | Model | What it does |
|---|---|---|
| `argus` | Haiku | Only checks: looks things up, searches, reads logs, runs builds and tests, and waits for them to finish |
| `atlas` | Sonnet | Does things: changes code, reads many files, researches, works in the browser, commits, pushes and merges |

Argus watches. Atlas does the heavy lifting. Your main conversation plans, decides and talks to you.

Claude picks the agent by itself. You can also ask for one by name.

Say "ship it" when your work is ready. `atlas` then commits, pushes, opens the pull request, waits for the
checks, merges the exact commit that was checked and updates your default branch. It stops at the first failure.

## On from the start

| Hook | Setting | What it does |
|---|---|---|
| Rules at session start | `session_rules` | Gives Claude a short list: which work goes to which agent |
| Agent safety guard | `agent_safety` | Stops both agents from deleting things and from force pushing, and stops `argus` from changing files or sending anything out. Other agents are not touched |

Neither of them blocks anything in your main conversation. The hooks need Python 3.9 or later.

## Strict mode

Strict mode is three more hooks that push long work to the agents. They are off until you turn them on.

| Hook | Setting | What it does |
|---|---|---|
| Command guard | `command_guard` | In the main conversation, blocks waiting loops, logs without a line cap, build, test and install runs, git commit and push, pull requests, and searches through a large folder tree |
| Read guard | `read_guard` | In the main conversation, blocks reading a whole log of more than 200 lines |
| Reminders | `reminders` | Suggests an agent after 3 reads in a row or 3 browser calls in one turn. It never blocks |

A block is one or two lines that name the agent to use. Files in the system temp folder, in Claude's scratchpad and
in folders named `tmp`, `temp` or `scratch` do not cause a block. A waiting loop and a push are still blocked there,
because the loop or the push is the reason and not the file.

**When a command has to run in the main conversation**, Claude sends it again with `# INLINE=1` at the end. That
works only after the same session was blocked for the same kind of command, so it cannot be used to skip the
question.

## Turn a hook on or off

- **For good:** run `/plugin configure toolkit@ai-engineer-toolkit`, switch the setting and restart Claude Code.
- **Off for one session:** start Claude Code with the variable `AI_ENGINEER_TOOLKIT_OFF` set to one or more names from
  the tables, such as `AI_ENGINEER_TOOLKIT_OFF=command_guard,reminders`. Use `all` for every hook.

## Limits

- **It cannot promise a number.** What you save depends on your work. A new agent starts from nothing and costs
  tokens too, so a tiny question is cheaper in the main conversation.
- **The rules and the agents cost a little** in every session.
- **The guards read the text of a command.** They do not see what a script does inside, and an unusual command can
  slip through or be blocked by mistake.
- **The safety guard is a safety net, not a lock.** Keep using Claude Code's permissions for anything that matters.
  That `atlas` commits only when asked, and does not sign in, submit or buy on a web page, is an instruction and
  not a block.
- **A session started with `--agent`** counts as an agent, so strict mode stays quiet in it.
- **If a hook fails, your command runs.** Without Python 3 the hooks do nothing and the agents still work.

## For contributors

The agents are in [`agents`](../agents) and the hooks in [`hooks`](../hooks), in plain Python with no
packages. Run the tests from the repository folder:

```bash
python tests/test_hooks.py
python tests/test_installers.py
```

Python has a different name on each system, so every command in [`hooks.json`](../hooks/hooks.json) tries `python3`,
`python` and `py`. The same line has to work in three shells. `sh` and Git Bash run the first half and stop at
`exit 0`. PowerShell reads that half as one quoted text, drops it and runs the second half.
