# Review checklist

Run `scripts/check_iac.py` first. It covers the points marked with (s), so spend your time on the others.
Report what you found with file and line, the most dangerous first, and say what you could not check.

**A change**

- [ ] The plan is in the pull request as a summary, and every replacement and deletion is explained
- [ ] Nothing in the plan is a surprise to the person who wrote the code
- [ ] Renames have a `moved` block
- [ ] New costs are named, with a price and a date, and costly parts are off by default
- [ ] The README has the new root, state key, secret name or manual step

**Structure**

- [ ] Every root has its own folder, backend and state key (s)
- [ ] Modules are our own, by relative path or at a fixed tag (s)
- [ ] Roots only choose values, and stage and prod use the same modules
- [ ] Each difference between stage and prod has a reason
- [ ] Modules are cut by what lives together, with one file per concern

**State and versions**

- [ ] S3 backend, `use_lockfile`, `encrypt` (s)
- [ ] The bucket has versioning, public access blocked and few readers. This needs a look at the account
- [ ] `required_version` allows only versions with locking (s)
- [ ] `~>` in roots, `>=` in modules, lock file committed (s)

**Secrets and access**

- [ ] No secret in code, defaults, tfvars, `.env` files in git, state or outputs (s, in part)
- [ ] No state, plan or `.terraform` in git (s), also not in its history
- [ ] No admin port open to the internet (s, only for literal values)
- [ ] Policies name actions and resources, and every `*` has a reason
- [ ] CI roles trust one repository and one ref, with `StringEquals`
- [ ] Actions are pinned to a SHA (s), and tokens have only the rights they need

**Data**

- [ ] Buckets, databases, keys and zones cannot be deleted by accident (s)
- [ ] Databases have backups, and somebody has restored one
- [ ] Storage is encrypted and not public

**Code**

- [ ] Variables have types, descriptions and useful validations (s, in part)
- [ ] `for_each` for named things, `count` only for on and off
- [ ] Names start with `<project>-<env>`, tags on everything (s, in part)
- [ ] Comments give reasons that are still true
- [ ] Tests plan with a mock provider and check what would hurt
