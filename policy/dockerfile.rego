package main

import rego.v1

# Policy-as-code gate for container build hygiene (maps to DevSecOps
# foundations + CI/CD security automation lectures). Conftest parses the
# Dockerfile into an array of instruction objects with .Cmd and .Value.

denied_bases := {
	"python:3.9-slim-buster",
	"python:latest",
	"ubuntu:latest",
	"debian:buster",
	"debian:stretch",
}

# Deny end-of-life or floating base images.
deny contains msg if {
	some i
	input[i].Cmd == "from"
	img := input[i].Value[0]
	denied_bases[img]
	msg := sprintf("disallowed or end-of-life base image: %q", [img])
}

# Require an explicit non-root USER instruction.
deny contains msg if {
	not has_user_instruction
	msg := "image must declare a non-root USER before CMD/ENTRYPOINT"
}

has_user_instruction if {
	some i
	input[i].Cmd == "user"
}
