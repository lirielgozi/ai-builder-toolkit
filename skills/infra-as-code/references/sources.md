# Sources

Every version and syntax claim in this skill was checked against these pages on **26 December 2026**. Tools
move fast, so open the page again when a decision depends on a number.

| Claim | Source |
|---|---|
| OpenTofu: `use_lockfile`, rights, versioning, moving away from DynamoDB, `init -reconfigure` | https://opentofu.org/docs/language/settings/backends/s3/ |
| OpenTofu: S3 locking is new in 1.10 | https://opentofu.org/docs/v1.10/intro/whats-new/ |
| Terraform: `use_lockfile` is off by default, `.tflock`, rights on it, DynamoDB is deprecated | https://developer.hashicorp.com/terraform/language/backend/s3 |
| Terraform: S3 locking arrived in 1.10 and became generally available in 1.11 | https://github.com/hashicorp/terraform/blob/v1.11/CHANGELOG.md |
| Conditional writes in S3, on which locking is built | https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html |
| Lock file is committed, records providers and not modules | https://opentofu.org/docs/language/files/dependency-lock/ |
| `providers lock` with `-platform` | https://opentofu.org/docs/cli/commands/providers/lock/ |
| OpenTofu 1.12: hashes for all platforms on `init`, `prevent_destroy` with variables | https://github.com/opentofu/opentofu/blob/v1.12/CHANGELOG.md |
| OpenTofu 1.8: variables in backends and module sources | https://opentofu.org/docs/v1.8/intro/whats-new/ |
| Terraform: only constants in the `terraform` block | https://developer.hashicorp.com/terraform/language/block/terraform |
| `~>` in roots, `>=` in modules | https://developer.hashicorp.com/terraform/language/providers/requirements |
| Override files can replace the backend | https://opentofu.org/docs/language/files/override/ |
| `prevent_destroy` ends when the block is removed, `ignore_changes`, `create_before_destroy` | https://opentofu.org/docs/language/resources/behavior/ |
| `sensitive` values are in state and plan. Ephemeral values from Terraform 1.10, write-only from 1.11 | https://developer.hashicorp.com/terraform/language/manage-sensitive-data |
| OpenTofu: write-only arguments from 1.11 | https://opentofu.org/docs/language/ephemerality/write-only-attributes/ |
| OpenTofu: ephemeral resources from 1.11 | https://opentofu.org/docs/language/ephemerality/ephemeral-resources/ |
| `value_wo` and `value_wo_version` of a parameter | https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ssm_parameter |
| Encrypting state and plans, `enforced`, `fallback`, lost keys | https://opentofu.org/docs/language/state/encryption/ |
| Saved plans can hold secrets, `-detailed-exitcode`, `-lock=false` is dangerous | https://opentofu.org/docs/cli/commands/plan/ |
| A saved plan is applied without a question, and ephemeral variables are given again | https://opentofu.org/docs/cli/commands/apply/ |
| `state push` checks lineage and serial | https://opentofu.org/docs/cli/commands/state/push/ |
| `force-unlock` | https://opentofu.org/docs/cli/commands/force-unlock/ |
| `import` blocks | https://opentofu.org/docs/language/import/ |
| `moved` blocks | https://developer.hashicorp.com/terraform/language/modules/develop/refactoring |
| `tofu test` applies by default, mock providers | https://opentofu.org/docs/cli/commands/test/ |
| GitHub's subject formats, also the one with ids | https://docs.github.com/en/actions/reference/security/oidc |
| Pin actions to a SHA, read-only token | https://docs.github.com/en/actions/reference/security/secure-use |
| The identity provider's thumbprint is optional | https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_openid_connect_provider |
| Session Manager needs no inbound port and no SSH key | https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html |
| Bucket name rules | https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html |
| RDS keeps its password in Secrets Manager with `manage_master_user_password` | https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/db_instance |
| Rules in their own resource, not mixed with `ingress` blocks | https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_security_group_ingress_rule |
| Queue in front of a function: six times the timeout, `maxReceiveCount` of at least 5 | https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html |
| Longest run time of a function, 30 minutes on that day | https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html |
| Price of a KMS key and its rotations | https://aws.amazon.com/kms/pricing/ |
| Budgets with email alerts are free | https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/ |
| Scanner ignore comments | https://trivy.dev/latest/docs/scanner/misconfiguration/config/config/ |

Seen by running OpenTofu 1.13 and not found on a page: a saved plan is refused as stale when the state
changed after it was made, and a mock provider fills computed values with random text in a plan.

## Versions on that day

| | Version |
|---|---|
| OpenTofu | 1.13.13. The 1.12 series is supported until 1 February 2027, 1.13 until 1 August 2027 |
| Terraform | 1.17.3 |
| AWS provider | 6.75.0 |
| `actions/checkout`, `opentofu/setup-opentofu`, `aquasecurity/trivy-action` | v7.0.1, v2.0.2, v0.36.0 |

The starter was checked with OpenTofu 1.13.1 and AWS provider 6.75.0. It was not run with Terraform, not with
the minimum version 1.11, and never applied to a real account.
