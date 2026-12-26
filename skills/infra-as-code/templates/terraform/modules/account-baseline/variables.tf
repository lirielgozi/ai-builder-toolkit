# terraform/modules/account-baseline/variables.tf

# --- Identity ---

variable "project" {
  description = "First part of every name."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,20}$", var.project))
    error_message = "Use 2 to 21 lower case letters, digits or hyphens, starting with a letter."
  }
}

variable "environment" {
  description = "Second part of every name. Things that exist once per account use shared."
  type        = string

  validation {
    condition     = contains(["shared", "stage", "prod"], var.environment)
    error_message = "The environment is shared, stage or prod."
  }
}

# --- Budget ---

variable "alert_email" {
  description = "Address for the budget emails. Has no default, because it is personal data. Checked in budget.tf at plan time."
  type        = string
}

variable "monthly_budget_usd" {
  description = "Expected monthly cost of the whole account in USD. Emails go out at 50, 80 and 100 percent. An alert does not stop any spending."
  type        = number

  validation {
    condition     = var.monthly_budget_usd > 0
    error_message = "The budget must be more than 0."
  }
}

# --- GitHub Actions ---

variable "enable_github_oidc" {
  description = "Create the identity provider for GitHub Actions. An account can have only one, so turn it on in one root. Free."
  type        = bool
  default     = false
}

# --- Tags ---

variable "tags" {
  description = "Extra tags for every resource."
  type        = map(string)
  default     = {}
}
