# terraform/modules/app-storage/variables.tf

# --- Identity ---

variable "project" {
  description = "Name of the app, the first part of every name."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,20}$", var.project))
    error_message = "Use 2 to 21 lower case letters, digits or hyphens, starting with a letter."
  }
}

variable "environment" {
  description = "Environment name, the second part of every name."
  type        = string

  validation {
    condition     = contains(["stage", "prod"], var.environment)
    error_message = "The environment is stage or prod."
  }
}

# --- Buckets ---

variable "buckets" {
  description = <<-EOT
    One bucket per purpose. The key becomes part of the bucket name and of its address in state, so
    renaming a key needs a moved block. noncurrent_days is how long an overwritten or deleted
    object can still be recovered. The releases key is required, because CI uploads there.
  EOT
  type = map(object({
    noncurrent_days = number
  }))

  validation {
    condition     = contains(keys(var.buckets), "releases")
    error_message = "The map needs a releases key."
  }

  validation {
    condition     = alltrue([for name, b in var.buckets : can(regex("^[a-z][a-z0-9-]*$", name)) && b.noncurrent_days >= 1])
    error_message = "Keys are lower case letters, digits and hyphens, and noncurrent_days is at least 1."
  }
}

variable "enable_customer_key" {
  description = "Encrypt with our own KMS key and not with the free S3 managed keys. About 1 USD a month, up to 3 USD after two yearly rotations, plus requests."
  type        = bool
  default     = false
}

# --- Access ---

variable "secret_parameter_names" {
  description = "Names of SSM parameters the app may read, each starting with a slash. Names only: the values are set outside this code."
  type        = set(string)
  default     = []

  validation {
    condition     = alltrue([for name in var.secret_parameter_names : startswith(name, "/") && !strcontains(name, "*")])
    error_message = "Each name starts with a slash and has no wildcard."
  }
}

variable "ci_subject" {
  description = "Exact subject of the GitHub Actions token that may upload releases: one repository, and one branch or environment. Null means no CI role."
  type        = string
  default     = null

  validation {
    condition     = var.ci_subject == null ? true : can(regex("^repo:[^*?:]+/[^*?:]+:(ref:refs/heads/|environment:)[^*?]+$", var.ci_subject))
    error_message = "Write the full subject, such as repo:example-org/photo-share:environment:prod, with no wildcard."
  }
}

# --- Tags ---

variable "tags" {
  description = "Extra tags for every resource."
  type        = map(string)
  default     = {}
}
