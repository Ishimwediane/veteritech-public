# andasy.hcl app configuration file generated for veteritechbackend on Friday, 08-Aug-25 10:57:53 EET
#
# See https://github.com/quarksgroup/andasy-cli for information about how to use this file.

app_name = "veteritechbackend"

app {

  env = {}

  port = 3000

  compute {
    cpu      = 1
    memory   = 256
    cpu_kind = "shared"
  }

  process {
    name = "veteritechbackend"
  }

}
