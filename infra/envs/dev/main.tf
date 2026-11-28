terraform {
  backend "local" {
    path = "../../shared/dev.tfstate"
  }

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "env_name" {}
variable "image" {}
variable "external_port" {}

module "webapp" {
  source = "../../modules/webapp"

  env_name      = var.env_name
  image         = var.image
  external_port = var.external_port
}