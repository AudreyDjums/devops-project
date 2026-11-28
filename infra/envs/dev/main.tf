module "webapp" {
  source = "../../modules/webapp"

  env_name     = var.env_name
  image        = var.image
  external_port = var.external_port
}

variable "env_name" {}
variable "image" {}
variable "external_port" {}