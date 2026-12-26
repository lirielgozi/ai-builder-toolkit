# terraform/modules/account-baseline/budget.tf
# One monthly budget for the whole account. Budgets with email alerts are free.

resource "aws_budgets_budget" "monthly" {
  name         = "${local.name_prefix}-monthly"
  budget_type  = "COST"
  time_unit    = "MONTHLY"
  limit_amount = tostring(var.monthly_budget_usd)
  limit_unit   = "USD"

  dynamic "notification" {
    for_each = toset([50, 80, 100])

    content {
      comparison_operator        = "GREATER_THAN"
      notification_type          = "ACTUAL"
      threshold                  = notification.value
      threshold_type             = "PERCENTAGE"
      subscriber_email_addresses = [var.alert_email]
    }
  }

  # Warns before the money is spent, once AWS has enough history to forecast
  notification {
    comparison_operator        = "GREATER_THAN"
    notification_type          = "FORECASTED"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    subscriber_email_addresses = [var.alert_email]
  }

  tags = local.common_tags

  lifecycle {
    # A precondition and not a variable validation: it runs at plan time only, so `validate` also
    # works in CI, where the .env file does not exist
    precondition {
      condition     = can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", var.alert_email))
      error_message = "Set a real address. The root reads ALERT_EMAIL from the .env file named in its main.tf."
    }
  }
}
