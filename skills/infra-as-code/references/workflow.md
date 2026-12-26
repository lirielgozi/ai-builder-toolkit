# From change to production

- [The steps](#the-steps) · [Reading a plan](#reading-a-plan) · [Production](#production) · [CI](#ci)
- [Applying from CI](#applying-from-ci) · [Bringing in what exists](#bringing-in-what-exists) · [Drift](#drift)
- [Destroying](#destroying) · [Joining an existing repository](#joining-an-existing-repository)

## The steps

1. **Branch.** Change the module, then the stage root. Prod comes in the same pull request when only values
   differ, and later when stage has to prove something first.
2. **Check** without credentials: `fmt`, `validate`, `test`, `check_iac.py`.
3. **Confirm the account**: `aws sts get-caller-identity`. Say its number to the user.
4. **Plan and save**, in the root: `tofu init`, then `tofu plan -out=tfplan`.
5. **Read it**, with `tofu show tfplan`. Put a summary in the pull request: what is added, changed, replaced and
   destroyed, and the cost. Do not paste the whole plan, because it can hold values that should not be public.
6. **Ask**, then `tofu apply tfplan`.
7. **Verify** that the thing works, not only that apply ended well. A second plan must say `No changes`.
8. **Clean up**: delete `tfplan`.

`tofu apply tfplan` does not ask any more. Giving the file is the approval, so the question has to come before.
If the state changed since the plan, the tool refuses it as stale. Plan and read again. It does not notice when
somebody changed the account by hand in between, so do not let hours pass.

## Reading a plan

| You see | It means | Ask |
|---|---|---|
| `-/+` or `must be replaced` | Destroy, then create | What is lost in between? Which argument says `# forces replacement`? |
| `+/-` | Create first, then destroy | Can both exist at once, with the same name? |
| `will be destroyed` | Gone | Is it in the pull request's text? Does it hold data? |
| `has moved to` | Only the address changes | Good, if nothing else changes |
| `(known after apply)` on a policy or name | Not known yet | Could it force a replacement further down? |
| `~` on a role, policy or security group | Access changes | Who can do more than before? |
| Changes you did not make | Drift, or another version | Find the reason before you apply |

A replacement that nobody expected usually comes from a rename (use `moved`), a changed `name`, a `count` that
shifted (use `for_each`), or an argument that AWS cannot change in place.

## Production

- Stage has run the same module version first.
- The person who decides types `apply <project> prod`. A thumbs up or "go on" from earlier does not count.
- For a change to a database or a key, know the way back before you start: a fresh backup or snapshot, and
  who can restore it.
- Do not combine a risky change with small ones. A plan with one replacement and forty tag changes hides the
  replacement.

## CI

`templates/.github/workflows/infra-checks.yml` runs on each pull request: format, `init` with a read-only lock
file, `validate`, module tests and a scanner for known misconfigurations. It has no cloud credentials, so it is
safe on any pull request.

When the scanner reports something you accept, put its ignore comment above the resource, **with the reason on the line above it**.
Do not lower the severity for the whole repository.

A plan in CI is useful and not free. The role that plans can read state, and with it every secret in state. The
code of a pull request runs with that role, since providers and `external` data sources are programs. If you
want it:

- Run it only for branches of your own repository, never for forks.
- Use a role that can read but not change, plus the rights for the lock file.
- Post the summary only. Logs of a public repository are public.

## Applying from CI

A person with a laptop is fine for a small team. When a pipeline applies, keep the same rule: **what was read is
what runs.**

1. A manual workflow takes the root as input, plans with `-out`, and stores the plan where only the pipeline can
   read it. A plan is a secret. A normal build artifact can be downloaded by everyone who can read the repository.
   OpenTofu can encrypt plan files.
2. A person reads the output and approves, through a GitHub environment with required reviewers.
3. The second job applies **that file** and then deletes it. It never plans again with `-auto-approve`.
4. For prod, an input must equal `apply <project> prod`, and the job stops if it does not.

Use a different role for each environment, trusted only for `environment:<name>`.

## Bringing in what exists

Something was made by hand and should be in code now:

1. Write the resource and an `import` block with its id.
2. Plan. It shows `will be imported`, plus every difference between your code and reality.
3. Change **the code** until only the import is left. The object is in use, and your first draft is not.
4. Ask, apply, and remove the `import` block later. It does nothing after the first time.

Prefer the block over the `tofu import` command, which changes state at once and without a review.

## Drift

A plan with changes nobody wrote means that somebody changed the account. Find out who and why first. Then
either put the change into code or let the plan undo it. `tofu plan -detailed-exitcode` returns 2 when there are
changes, which is enough for a check on a schedule.

## Destroying

Destroying a whole environment needs a yes for exactly that. First run `tofu plan -destroy -out=tfplan` and
read the list with the user: which data goes, whether there is a copy, and what else uses it. `prevent_destroy`
will stop it at each protected object. That is its job. Remove the protection in a separate, reviewed change.

## Joining an existing repository

1. **Read before you write**: every `state.tf` or backend, the versions, one complete module, the README, the
   pipelines. Run `check_iac.py` for an overview.
2. **Follow what is there.** Names, layout, tags and tools stay as they are, also where this skill does it another
   way. One consistent repository is better than two styles.
3. **Do the task**, and only the task.
4. **Propose the rest** as a short list, most dangerous first, each with its risk and its effort:

| First | Then | When there is time |
|---|---|---|
| Secrets or state in git, open admin ports, no locking, no versioning on the state bucket | Lock file not committed, stored CI keys, `-auto-approve`, unprotected data | Layout, names, tags, registry modules |

5. **One change per pull request**, each with a plan that shows no unexpected change. Moving code between roots or
   modules means moving state, so it needs a backup, `moved` blocks and a yes.

A layout that works does not have to look like this one. Say what the change would give, and accept a no.
