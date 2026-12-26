# Secrets and access

How the security rules look in HCL. The rules themselves, with their tests, are in the `secure-by-design`
skill: SI-01 (secrets), SI-03 (open ports), SI-05 (small keys) and SI-13 (pipeline).

- [Secrets](#secrets) · [Values that never reach state](#values-that-never-reach-state) · [What git ignores](#what-git-ignores)
- [Ports](#ports) · [Roles](#roles) · [CI without stored keys](#ci-without-stored-keys)

## Secrets

**Create the value outside, and let the code know only its name.**

```hcl
# main.tf of the root: a name, not a value
secret_parameter_names = ["/photo-share/prod/session-key"]
```

The module turns the name into a right to read exactly that parameter, and the app reads it when it starts.
`modules/app-storage/iam.tf` shows the policy. A person creates the value in the console or with the CLI,
and `terraform/README.md` lists which ones are needed.

What does **not** keep a secret out of state:

| Looks safe | Why it is not |
|---|---|
| `sensitive = true` | Hides the value on the screen. State and saved plans have it in plain text |
| `ignore_changes = [value]` | The first value is still in state |
| `data "aws_ssm_parameter"` and similar | Reading a value copies it into state |
| `random_password`, `tls_private_key`, `aws_iam_access_key` | The result is in state |
| `.env` or `.tfvars` outside git | What a root reads from there and passes to a resource ends up in state |

Prefer services that make their own secret. RDS can create and rotate its password in Secrets Manager with
`manage_master_user_password = true`, and no code ever sees it.

If a secret was ever in git, in a plan that was shared, or in a state that too many can read, replace it.
Deleting the file is not enough.

## Values that never reach state

OpenTofu 1.11 and Terraform 1.11 have **write-only arguments**, which end in `_wo`. The provider gets the value,
and state holds null. **Ephemeral** resources and variables exist only during the run. OpenTofu has them from
1.11, Terraform from 1.10.

```hcl
variable "api_key" {
  description = "Key of the mail provider. Passed at run time, never stored."
  type        = string
  ephemeral   = true
}

resource "aws_ssm_parameter" "api_key" {
  name             = "/photo-share/prod/mail-api-key"
  type             = "SecureString"
  value_wo         = var.api_key
  value_wo_version = 1 # raise it by one to write a new value
}
```

- The tool cannot see that a write-only value changed. Only a new `_wo_version` sends it again.
- An ephemeral variable is not saved in a plan file, so it must be given again when that plan is applied.
- Not every resource has such an argument. Look in the provider's docs.
- Use this when the code has to deliver the value. Otherwise creating it outside is simpler.

## What git ignores

Ignore `.terraform/`, `*.tfstate` and its backups, saved plans, `*.tfvars` with values, `.env.*` and override
files. Commit `.terraform.lock.hcl` and `.env.example`. The full list is in `templates/.gitignore`. Ignoring a file
does not remove one that is already committed, and `check_iac.py` finds those.

## Ports

- Never `0.0.0.0/0` or `::/0` for SSH, remote desktop, databases, caches or dashboards. Only web ports are public,
  and best on a load balancer or CDN.
- To get a shell on a server, use **Session Manager**. The instance has a role with
  `AmazonSSMManagedInstanceCore` and a way out to AWS. It needs no inbound port and no SSH key.
- Session Manager can also forward a port, which replaces the open database port "only for a minute".
- Reference the other security group in a rule, not an address range, when both sides are in AWS.
- Use `aws_vpc_security_group_ingress_rule`, one resource per rule, with a description. Do not mix it with
  `ingress` blocks in the group itself, because the two overwrite each other.
- The default network of an account has public subnets. Say so if you use it, and why it is fine.

## Roles

- One role per job. The app that reads photos and the pipeline that uploads releases are two roles.
- Name the actions and the resources. `s3:*` or `Resource = "*"` needs a comment with the reason. Some actions,
  such as `ecr:GetAuthorizationToken`, accept only `*`.
- Give every statement a `Sid` that says what it is for. It is the first thing a reviewer reads.
- Write policies with `jsonencode`, and keep them beside what they protect.
- Limit who may assume a role as carefully as what the role may do.

## CI without stored keys

GitHub Actions can ask AWS for credentials that last an hour. Two parts are needed:

1. **The identity provider**, once per account, in `shared/account`. It gives no access by itself.
2. **A role per job** that trusts one exact subject, with `StringEquals`:

```hcl
Condition = {
  StringEquals = {
    "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
    "token.actions.githubusercontent.com:sub" = "repo:example-org/photo-share:environment:prod"
  }
}
```

| The job runs | Subject ends with |
|---|---|
| On a branch, with no environment | `:ref:refs/heads/main` |
| With `environment: prod` | `:environment:prod`, whatever the branch. Limit branches in the environment's settings |
| On a pull request, with no environment | `:pull_request`. Anyone who can open one gets it, so give it nothing that matters |

**The start of the subject has two forms.** Repositories created after 15 July 2026 send
`repo:<owner>@<owner-id>/<repo>@<repo-id>`, and so do repositories that were renamed or moved after that date or
that opted in. Others send `repo:<owner>/<repo>`. Look up the real one and do not guess. The repository's OIDC
settings show it, and so does GitHub's `actions-oidc-debugger`. A wrong subject gives "Not authorized to
perform sts:AssumeRoleWithWebIdentity".

In the workflow, the job needs `permissions: id-token: write`, only on that job. Pin every action to a full
commit SHA with the version in a comment. A tag can be moved to other code, a SHA cannot.
