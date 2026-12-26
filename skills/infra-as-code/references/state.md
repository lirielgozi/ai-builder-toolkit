# State

State is the list that connects the code to real objects. Lose it, and the tool wants to create everything
again. Leak it, and every value in it is out.

- [The bucket and the keys](#the-bucket-and-the-keys) · [Bootstrap](#bootstrap) · [Locking](#locking)
- [Add locking to an existing project](#add-locking-to-an-existing-project) · [A stuck lock](#a-stuck-lock)
- [Back from a bad state](#back-from-a-bad-state) · [Encrypting state on your side](#encrypting-state-on-your-side)
- [Where Terraform differs](#where-terraform-differs)

Every step here that writes to state needs the user's yes for that step.

## The bucket and the keys

```hcl
terraform {
  backend "s3" {
    bucket       = "111122223333-tf-state"
    key          = "photo-share-prod/app.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
```

- **One bucket per account**, named `<account-id>-tf-state`. The name tells you which account a state belongs to.
- **One state per root.** Keys: `<project>-<env>/<name>.tfstate`, and `shared/<purpose>.tfstate`. Two roots with
  one key destroy each other's objects, so check before you copy a `state.tf`.
- **Written out in full**, with no `-backend-config` flags, so `tofu init` works for everyone in the same way.
- **The bucket** has versioning, encryption, public access blocked, a policy that refuses plain HTTP, and a
  rule that removes old versions. Locking writes and deletes an object on every run, so versions pile up.
- **Few readers.** Read access to state is read access to everything in it. Limit roles to their own key.

Rights a run needs: `s3:ListBucket` on the bucket, `s3:GetObject` and `s3:PutObject` on the key, and
`s3:GetObject`, `s3:PutObject` and `s3:DeleteObject` on `<key>.tflock`. A read-only plan role needs the lock
rights too.

## Bootstrap

The bucket cannot hold the state of its own creation before it exists. `templates/terraform/bootstrap/`
solves this once per account:

1. Check that the account has no state bucket yet. If it does, use it and skip all of this.
2. `backend_override.tf` with a `local` backend replaces the S3 backend for the first run. Override files are a
   feature of both tools, and `.gitignore` keeps this one out of git.
3. Init, plan, and apply after a yes. The state is a local file now.
4. Delete the override, run `tofu init -migrate-state`, and answer yes to the copy.
5. `tofu plan` must say `No changes`. Only then delete the local state file and its backup.

The committed code is always in its final form, and the exact commands are in `templates/terraform/README.md`.

If the bucket exists but no code describes it, do not create a second one. Write the bootstrap root for
it, add `import` blocks, and work until the plan shows no change that you did not intend.

## Locking

`use_lockfile = true` makes the backend create `<key>.tflock` next to the state with a conditional write. S3
accepts only the first, so a second run stops with an error. No DynamoDB table is needed.

| | OpenTofu | Terraform |
|---|---|---|
| First version with it | 1.10 | 1.10, generally available from 1.11 |
| Default | Off | Off |
| Locking with DynamoDB | Still supported | Deprecated, to be removed |

A `concurrency` group in CI is not a replacement. It does not know about a laptop.

## Add locking to an existing project

The danger is the time in between: someone with an old checkout does not look for the lock and runs over
the one who holds it.

1. **List who runs this state**: people, CI images, scripts. All of them need version 1.10 or later. An older
   version stops with an error on the new argument, so update the tools first.
2. **Give the rights** for `<key>.tflock` to every role that plans or applies.
3. **Check that versioning is on** for the bucket, and save a copy: `tofu state pull > before.tfstate`. Treat
   the copy as a secret, keep it out of git and delete it at the end.
4. **Start with the least important root.** Add `use_lockfile = true`, raise `required_version`, run
   `tofu init -reconfigure`, then `tofu plan`. It must show no changes.
5. **Prove it.** Start `tofu apply` and leave it at the question. In a second terminal run `tofu plan`. It must
   stop with a lock error. Then answer no to the first.
6. **Merge, tell everyone to pull**, and wait until open branches have the change. Then do the next root.

If the project locks with DynamoDB today, set both arguments first. The run then takes both locks, so old
and new checkouts respect each other. Remove `dynamodb_table` when every checkout has the new line.

## A stuck lock

A run that crashed leaves its lock behind. The error shows the lock id, who took it and when.

1. Find that person or pipeline. If the run may still be alive, wait.
2. Tell the user what the lock says and that nobody is running. Ask.
3. After the yes: `tofu force-unlock <id>`, in the same root. It asks once more. Do not use `-force`.
4. Plan, because the crashed run may have changed things halfway.

Never go around a lock with `-lock=false`, and do not delete the `.tflock` object by hand.

## Back from a bad state

First stop everyone else, and change nothing until you know what happened.

**The run could not save its state.** The tool leaves `errored.tfstate` in the folder. It is the only record of
what was just built. Keep it. After a yes: `tofu state push errored.tfstate`, then plan.

**The state in S3 is wrong or empty.**

1. Copy what is there now: `tofu state pull > broken.tfstate`.
2. List older versions: `aws s3api list-object-versions --bucket <bucket> --prefix <key>`.
3. Download the last good one: `aws s3api get-object --bucket <bucket> --key <key> --version-id <id> good.tfstate`.
4. Compare the lists of resources. Everything created after that version is missing from it.
5. After a yes, put it back. `tofu state push good.tfstate` is refused, because its serial number is lower than
   the current one. Raise `serial` in the file to one above the current value and push again. Do not use
   `-force`, which also skips the check that this is the same state at all.
6. Plan. What was created since then shows up as "to be created". Import those objects, and do not apply until
   the plan is empty or fully explained.
7. Delete the local copies.

**One object is missing or listed twice.** Use an `import` or `removed` block in code, so that the repair is
reviewed like any change.

## Encrypting state on your side

S3 encrypts what it stores, but everyone who may read the object gets plain text. OpenTofu can also encrypt
state and plan files before they leave your machine. Use it when a root has a secret in state that you
cannot avoid. For other roots it is one more thing to lose.

- Use a KMS key from another root, with `prevent_destroy`, and a separate key for each state.
- **Without the key the state is gone.** Decide who can recover it before you turn it on.
- An existing state needs a `fallback` to the unencrypted method for the first apply. Afterwards remove the
  fallback and set `enforced = true`.
- After that, Terraform cannot read the state any more.

The [OpenTofu page](https://opentofu.org/docs/language/state/encryption/) has the exact blocks. Follow it
and not your memory.

## Where Terraform differs

| Topic | What changes with Terraform |
|---|---|
| Command | `terraform` in place of `tofu`. The `.tf` files in `templates/` use nothing that only OpenTofu has |
| Lock file | It names another registry, `registry.terraform.io`. Delete the starter's lock files and create your own |
| Hashes in the lock file | OpenTofu 1.12 and later write them for all platforms on `init`. Otherwise run `providers lock` with one `-platform` flag for each system in use |
| Encrypting state on your side | Not part of Terraform |
| Backend values | Constants only. OpenTofu 1.8 and later also accept variables, but this layout does not use them |
| `prevent_destroy` from a variable | OpenTofu 1.12 and later. Terraform wants `true` or `false` |
| DynamoDB locking | Deprecated |

Pick one tool per state and stay with it. Moving from one to the other is a project of its own, with a
backup and an empty plan at the end.
