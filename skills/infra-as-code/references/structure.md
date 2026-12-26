# Structure and style

How roots and modules are cut, named and written. The starter in `templates/terraform/` is a working
example of everything here.

- [Roots](#roots) · [Modules](#modules) · [Sharing a module](#sharing-a-module) · [Variables](#variables)
- [Names and tags](#names-and-tags) · [Many of one thing](#many-of-one-thing) · [Guards](#guards)
- [Renames](#renames) · [Cost switches](#cost-switches) · [Compute and queues](#compute-and-queues)
- [Tests](#tests) · [Comments](#comments)

## Roots

A root is a folder you run `tofu` in. There is one per environment, and one per shared purpose.

| File | Holds |
|---|---|
| `state.tf` | The backend block, written out in full |
| `providers.tf` | `required_version`, `required_providers`, the provider with `allowed_account_ids` and `default_tags` |
| `main.tf` | Module calls with their values |
| `outputs.tf` | Only what a person or a pipeline needs. Each with a description |

- **Folders and not workspaces.** With workspaces the same folder means stage or prod, depending on a
  command somebody typed earlier. A folder shows it in the path, and lets prod differ where it has to.
- **`allowed_account_ids`** stops a run whose credentials belong to another account.
- **`shared/<purpose>/`** is for things that exist once per account, such as the budget, the GitHub identity
  provider or a DNS zone. Put each in exactly one root.
- **Apply order:** `bootstrap`, `shared/*`, `stage`, `prod`.

**When one root needs something from another**, look it up by name with a data source, as
`modules/app-storage/iam.tf` does with the identity provider, or build the name from the naming rule.
Avoid `terraform_remote_state`: whoever reads one output with it can read the whole other state.

## Modules

Cut modules by what lives and dies together, not by AWS service. "The worker with its queue, its role and
its alarm" is a good module. "All IAM roles" is not, because every change touches it.

```text
modules/worker/
  versions.tf     minimum versions
  variables.tf    inputs, grouped under short headings
  locals.tf       name_prefix, common_tags, computed names
  queue.tf        one file per concern, named after it
  iam.tf
  alarms.tf
  outputs.tf
  tests/worker.tftest.hcl
```

- Always written by us, always called by relative path: `source = "../modules/worker"`.
- A module does not configure a provider. A second region comes in through `configuration_aliases`.
- A module that only wraps one resource with the same arguments adds nothing. Leave it out.
- Put only what other code uses in `outputs.tf`.
- `bootstrap/` is the one root with resources of its own, because nothing else exists when it runs.

When a public module solves a hard problem well, read it, learn from it, and write the part you need.

## Sharing a module

| Consumers | Do |
|---|---|
| One repository | Relative path |
| Two repositories | Copy it. Two copies may grow apart, and that is often right |
| Three | Move it to a repository of its own and release versions |

A shared module is called at a fixed tag, never at a branch:

```hcl
module "worker" {
  source = "git::https://github.com/example-org/tf-modules.git//worker?ref=v1.2.0"
}
```

The lock file records providers only and not modules, so the tag is the only thing that pins it. A
breaking change gets a new major version and a note on how to move over.

## Variables

```hcl
variable "retention_days" {
  description = "How long a message waits for a worker before it is lost. AWS allows up to 14."
  type        = number
  default     = 4

  validation {
    condition     = var.retention_days >= 1 && var.retention_days <= 14
    error_message = "Choose 1 to 14 days."
  }
}
```

- Every variable has a `type` and a `description` that says what it means for the reader.
- Validate where a wrong value is possible: names, environments, ranges, emails, ARNs. The message says
  what to write.
- A default is a safe choice for everyone. If there is none, leave it out, so that the caller must decide.
  Never give a default to a secret, a personal address or an open network range.
- Use `object({...})` for values that belong together, and never `any`.

**Where values live.** Values that everybody needs, such as sizes and retention, stand in the root's `main.tf`,
where a review sees them. `.env.<name>` at the top of the repository is for settings that are not secret but
should not be in git, such as a personal email address. The root reads it with `file()`, as
`shared/account/main.tf` shows. A missing file must stop the plan with a clear message. If it silently gave
empty values, a colleague's plan would remove what your file had switched on.

## Names and tags

- `name_prefix = "${var.project}-${var.environment}"` in every module, and every name starts with it.
- Bucket names are shared by all AWS customers, so they end with the account id. They have at most 63
  characters.
- Labels in the code are short nouns: `this` when there is one of its kind, otherwise its role, such as
  `app` or `ci`. Do not repeat the type: `aws_iam_role.ci`, not `aws_iam_role.ci_role`.
- `default_tags` on the provider tags everything, also what a module forgets. The module's `common_tags` keep it
  tagged when somebody else's root has no default tags. Both set `Project`, `Environment` and `ManagedBy`.
- `ManagedBy = "terraform"` names the language, like the folder. Change it only everywhere at once.

## Many of one thing

- `for_each` with a map or set for things that have a name. Removing one leaves the others alone.
- `count = var.enable_x ? 1 : 0` only for something that is there or not. Read it with `one(x[*].arn)`.
- Never `count` over a list of named things. Remove the first, and all others shift by one and are replaced.
- Keys must be known at plan time. Loop over the input variable, not over another resource. Looping over an
  `aws_s3_bucket` also brings a page of warnings about its old arguments.

## Guards

| Guard | Use it for |
|---|---|
| `validation` | One input is wrong |
| `precondition` | A combination is wrong, or the check should run only at plan time |
| `prevent_destroy` | Buckets, databases, keys, DNS zones |
| `deletion_protection` | The same, on services that have it. It also stops the console and the CLI |
| `create_before_destroy` | Things in use during a replacement, such as certificates |

`prevent_destroy` works only while the block is in the code. Delete the whole resource block and the
protection goes with it, so the plan destroys the object. Read plans even when everything is protected.

Use `ignore_changes` only when something outside is meant to change that argument, such as an autoscaler,
and write down what. Otherwise it hides drift.

## Renames

Changing a label or moving a resource into a module makes the plan destroy the old one and create a new
one. A `moved` block tells the tool that it is the same object:

```hcl
moved {
  from = aws_s3_bucket.photos
  to   = module.app_storage.aws_s3_bucket.this["photos"]
}
```

The plan then says `has moved to` and shows no destroy. Keep the block until every root that uses the module
has applied it. It covers the address only. A change to the name in AWS itself can still force a
replacement.

To stop managing something without deleting it, use a `removed` block that keeps the object. Read the
docs of your tool for its exact form, because the two tools differ here.

## Cost switches

```hcl
variable "enable_customer_key" {
  description = "Encrypt with our own KMS key. About 1 USD a month, up to 3 USD after two yearly rotations, plus requests."
  type        = bool
  default     = false
}
```

- An **optional** part with a fixed price is off until somebody turns it on: NAT gateways, web firewalls,
  customer keys, detailed logs, a second zone.
- Parts that keep the system safe or tell you that it broke stay on, such as an alarm for cents. Write their
  price in the README.
- Look the price up on the AWS price page for the region on the day you write it. Do not quote it from
  memory. If you could not check it, say so in the description.
- If the design cannot work without a costly part, it is not a switch. Say the price in the README and in
  your hand-over.
- The account's budget is in `modules/account-baseline`. AWS updates billing data a few times a day, so an
  alert can arrive hours after the money is spent.

## Compute and queues

The starter has no example of these, because the right one depends on the app. Defaults that work:

| The work | Start with |
|---|---|
| Short jobs or requests, uneven load | Lambda. No fixed cost and no network to run |
| Long or steady jobs, or an existing container | A container service such as ECS on Fargate. It is billed while it runs |
| A server of your own | Only with a reason, because somebody has to patch it |

**Look up limits and prices** in the AWS docs before you write them into a validation or a description. They
change, and what you remember may be old. The longest run time of a function is one that did.

**The code is not part of the infrastructure.** A pipeline deploys it and tofu creates the place for it. A
function cannot be created empty, so give it a small placeholder and set `ignore_changes` on the arguments
that the pipeline changes. Without that, the next apply puts the placeholder back.

**A queue with a worker is one module**: queue, dead letter queue, worker, role, log group and alarm.

- The dead letter queue keeps jobs that failed several times. An alarm on it tells a person. Without the
  alarm nobody looks.
- The time a message stays hidden (`visibility_timeout_seconds`) must be longer than the longest job, or the job
  runs twice. For Lambda, AWS advises at least six times the function's timeout, and `maxReceiveCount` of 5
  or more.
- The same message can still arrive twice, so the worker's code must accept that.
- Cap how many workers run at once. It limits the bill and protects what they call.
- Create the log group in code, with a retention. Otherwise the service makes one that keeps logs for ever.
- The sender gets the right to send, the worker the rights to receive and delete. Two roles.

**A new provider**, such as `archive`, goes into `required_providers` of the module and of the root. Then run
`tofu init` in every root that uses it and commit the changed lock files.

## Tests

`tofu test` runs `*.tftest.hcl` files. By default a `run` block **applies and creates real infrastructure**.
Always set both of these in module tests:

```hcl
mock_provider "aws" {}

run "defaults" {
  command = plan
  assert {
    condition     = length(aws_kms_key.storage) == 0
    error_message = "The paid key must be off by default."
  }
}
```

Test what would hurt: names, that costly switches are off, that nothing is public, that a policy does not
allow more than it should, that wrong input is refused (`expect_failures`). Skip tests that repeat the code.

Two limits. A mock knows nothing about AWS, so an accepted plan can still fail for real. And it fills computed
values with random text. Where another argument needs a real ARN or JSON, the run then fails with a message
such as "invalid ARN". Give the mock a value:

```hcl
mock_provider "aws" {
  mock_resource "aws_sqs_queue" {
    defaults = { arn = "arn:aws:sqs:us-west-2:111122223333:example" }
  }
}
```

To test the exact text of a policy, build the ARN from names in `locals.tf`, as `app-storage` does.

## Comments

- The first line is the path, the next ones say what the file is for.
- After that, only reasons: why this number, why not the obvious way, what breaks without it.
- Sections in a long file get a short heading: `# --- Access ---`.
- No history and no names. Git has both.
