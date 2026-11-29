package main

import rego.v1

# Policy-as-code severity gate evaluated over the normalized findings bundle
# produced by scripts/aggregate_findings.py. The pipeline fails if any finding
# at or above the configured severity budget is present.

# Severity budget: zero tolerance for CRITICAL and HIGH.
blocking_severities := {"CRITICAL", "HIGH"}

deny contains msg if {
	some f in input.findings
	sev := upper(f.severity)
	blocking_severities[sev]
	msg := sprintf(
		"%s finding blocks release: [%s] %s (%s)",
		[sev, f.source, f.id, f.title],
	)
}

# Informational: surface the total count as a warning as well.
warn contains msg if {
	count(input.findings) > 0
	msg := sprintf("%d total security findings aggregated", [count(input.findings)])
}
