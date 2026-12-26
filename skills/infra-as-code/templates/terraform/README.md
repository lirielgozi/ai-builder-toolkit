# Infrastructure of photo-share

Everything photo-share runs on in AWS, as [OpenTofu](https://opentofu.org) code. Nothing is created
by hand. If it is not in this folder, it does not belong in the account.

## Map

| Folder | What it is | State key |
|---|---|---|
| `bootstrap/` | The bucket that holds all state. Once per account | `shared/bootstrap.tfstate` |
| `shared/account/` | Monthly budget, trust between GitHub Actions and AWS. Once per account | `shared/account.tfstate` |
| `stage/` | The stage environment | `photo-share-stage/app.tfstate` |
| `prod/` | The production environment | `photo-share-prod/app.tfstate` |
| `modules/account-baseline/` | Budget and GitHub identity provider | none, used by a root |
| `modules/app-storage/` | Private buckets, the app's rights, the CI upload role | none, used by a root |

State is in the S3 bucket `111122223333-tf-state`, one file per root. Locking is on, so a second run at
the same time stops with an error and does no damage.

## What it costs

| Part | Per month |
|---|---|
| Buckets | Storage and requests only |
| Budget with email alerts, identity provider, roles | Free |
| `enable_customer_key` (off) | About 1 USD, up to 3 USD after two yearly rotations, plus requests |

## First build of a new account

You need OpenTofu 1.11 or later and credentials for the account. Replace `111122223333`, `us-west-2`,
`photo-share` and `example-org` everywhere first.

**1. The state bucket.** It cannot keep its own state in a bucket that does not exist, so the first run
uses a local file. Create `terraform/bootstrap/backend_override.tf`, which git ignores:

```hcl
terraform {
  backend "local" {}
}
```

Then, in `terraform/bootstrap`:

```bash
tofu init
tofu plan -out=tfplan      # read it: only additions
tofu apply tfplan
```

Delete `backend_override.tf` and move the state into the new bucket:

```bash
tofu init -migrate-state   # answer yes to copying the state
tofu plan                  # must say: No changes
```

When the plan is empty, delete the local `terraform.tfstate`, its backup and `tfplan`.

**2. The account.** Copy `.env.example` to `.env.shared` at the top of the repository and set
`ALERT_EMAIL`. Then init, plan and apply `terraform/shared/account`.

**3. The secrets.** See below. Create them before the app starts.

**4. Stage, then prod.** Init, plan and apply `terraform/stage`. Check that it works, then do the same in
`terraform/prod`.

## Everyday change

```bash
cd terraform/stage
tofu init
tofu plan -out=tfplan
tofu show tfplan           # read it, look for "destroy" and "must be replaced"
tofu apply tfplan          # exactly the plan you read
```

Delete `tfplan` afterwards. It can hold values in plain text. Stage goes first, prod after it.

Before production, the person who applies says so in writing: `apply photo-share prod`.

## Secrets

Secrets are created outside this code, and the code knows only their names. Nothing secret goes into a
`.tf` file, a `.env` file or a variable, because state keeps what it is given in plain text.

| Name | What it is |
|---|---|
| `/photo-share/<env>/session-key` | Signs login sessions |

Create one in the AWS console under Systems Manager, Parameter Store, as a SecureString. The console keeps
the value out of your shell history.

## CI

`.github/workflows/infra-checks.yml` checks format, validity, tests and known misconfigurations on every
pull request. It has no cloud credentials. Add new roots and modules to its lists.

The release pipeline assumes the role in the output `ci_role_arn`. That role trusts one `ci_subject`. New
GitHub repositories send a subject that also holds the owner's and repository's ids, so look up the exact
text before you set it.

## Remove a bucket on purpose

Buckets have `prevent_destroy`. To remove one: copy the data you need, remove the protection in a pull
request of its own, empty the bucket, then remove its entry and read the plan.
