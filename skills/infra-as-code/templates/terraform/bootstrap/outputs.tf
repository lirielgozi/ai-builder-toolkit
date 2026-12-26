# terraform/bootstrap/outputs.tf

output "state_bucket" {
  description = "Name to use as bucket in every state.tf of this account."
  value       = aws_s3_bucket.state.bucket
}
