# terraform/modules/app-storage/outputs.tf

output "bucket_names" {
  description = "Bucket name for each key in var.buckets."
  value       = { for key, bucket in aws_s3_bucket.this : key => bucket.bucket }
}

output "app_policy_arn" {
  description = "Policy to attach to the role the app runs as."
  value       = aws_iam_policy.app.arn
}

output "ci_role_arn" {
  description = "Role for the release pipeline, or null when ci_subject is not set."
  value       = one(aws_iam_role.ci[*].arn)
}
