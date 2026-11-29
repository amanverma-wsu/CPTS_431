#!/usr/bin/env python3
"""Normalize scanner outputs into a single findings bundle for policy-as-code.

Reads Bandit and pip-audit JSON reports and emits a flat JSON document:

    {"findings": [{"source", "id", "title", "severity"}, ...]}

The policy gate (policy/severity.rego) evaluates this bundle with Conftest.
This script is deliberately dependency-free so it runs anywhere in CI.
"""
from __future__ import annotations

import argparse
import json
import os
from typing import Dict, List


def _load(path: str) -> dict | list | None:
    if not path or not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as fh:
        try:
            return json.load(fh)
        except json.JSONDecodeError:
            return None


def from_bandit(data) -> List[Dict]:
    findings: List[Dict] = []
    if not isinstance(data, dict):
        return findings
    for r in data.get("results", []):
        findings.append(
            {
                "source": "bandit",
                "id": r.get("test_id", "B000"),
                "title": r.get("issue_text", "").strip()[:120],
                "severity": str(r.get("issue_severity", "LOW")).upper(),
            }
        )
    return findings


def from_pip_audit(data) -> List[Dict]:
    findings: List[Dict] = []
    # pip-audit --format json emits {"dependencies": [...]} or a bare list.
    deps = []
    if isinstance(data, dict):
        deps = data.get("dependencies", [])
    elif isinstance(data, list):
        deps = data
    for dep in deps:
        name = dep.get("name", "?")
        for v in dep.get("vulns", []) or []:
            findings.append(
                {
                    "source": "pip-audit",
                    "id": v.get("id", "VULN"),
                    "title": f"{name} {dep.get('version', '')}".strip(),
                    # pip-audit does not emit CVSS severity; dependency CVEs are
                    # treated as HIGH by policy unless explicitly downgraded.
                    "severity": "HIGH",
                }
            )
    return findings


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bandit", default="reports/bandit.json")
    ap.add_argument("--pip-audit", dest="pip_audit", default="reports/pip-audit.json")
    ap.add_argument("--out", default="reports/findings.json")
    args = ap.parse_args()

    findings: List[Dict] = []
    findings += from_bandit(_load(args.bandit))
    findings += from_pip_audit(_load(args.pip_audit))

    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump({"findings": findings}, fh, indent=2)

    by_sev: Dict[str, int] = {}
    for f in findings:
        by_sev[f["severity"]] = by_sev.get(f["severity"], 0) + 1
    print(f"aggregated {len(findings)} findings -> {args.out}")
    for sev, n in sorted(by_sev.items()):
        print(f"  {sev}: {n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
