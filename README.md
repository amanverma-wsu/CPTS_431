# RoboSentinel — Secure CI/CD Pipeline for a CPS / ML Telemetry Detector

Course project (CPTS 431 — Security Analytics and DevSecOps). RoboSentinel is a
small anomaly-detection service for robotic / UAV telemetry, wrapped in a
**secure CI/CD pipeline** that enforces security at every stage of the software
delivery lifecycle. The application intentionally contains realistic
vulnerabilities (see [`docs/planted_vulnerabilities.md`](docs/planted_vulnerabilities.md))
so the pipeline has concrete defects to detect and block.

## Pipeline architecture

```
 commit / pull request
        |
        v
 +--------------+   +-----------------+   +------------------+
 | Build + Test | ->| SAST            | ->| Secret scanning  |
 | (pytest)     |   | Bandit, Semgrep |   | Gitleaks         |
 +--------------+   +-----------------+   +------------------+
        |
        v
 +------------------+   +-----------------+   +-------------------+
 | SCA (deps)       | ->| SBOM            | ->| Supply-chain scan |
 | pip-audit        |   | Syft (SPDX)     |   | Grype             |
 +------------------+   +-----------------+   +-------------------+
        |
        v
 +-------------------+   +----------------------------------+
 | Container scan    | ->| POLICY-AS-CODE GATE (OPA/Conftest)|  --> pass/FAIL
 | Trivy image       |   | Dockerfile hygiene + severity    |
 +-------------------+   +----------------------------------+
```

Each scanner publishes a report artifact. The **policy-as-code gate** is the
hard merge gate: it fails the build when the Dockerfile violates container
hygiene rules or when any aggregated finding meets the blocking severity budget.

## Repository layout

```
src/robosentinel/      application (telemetry, model, engine, controller, cli)
tests/                 unit tests (pytest)
requirements.txt       pinned production deps (intentionally outdated for SCA)
Dockerfile             container image (intentionally EOL base for image scan)
policy/                OPA/Rego policies (dockerfile.rego, severity.rego)
scripts/               findings aggregator for the policy gate
.github/workflows/     secure-cicd GitHub Actions pipeline
docs/                  planted-vuln catalog, evidence, report, slides
```

## Running locally

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt

# unit tests
PYTHONPATH=src python -m pytest -q

# demo the detector
PYTHONPATH=src python -m robosentinel.cli demo
```

### Running individual security stages

```bash
bandit -r src                                 # SAST
gitleaks detect --source . --no-git           # secrets
syft scan dir:. -o spdx-json                  # SBOM
python scripts/aggregate_findings.py          # normalize findings
conftest test Dockerfile --policy policy/dockerfile.rego
conftest test reports/findings.json --policy policy/severity.rego
```

## Results

Captured scanner output is under [`docs/evidence/`](docs/evidence/). On the
intentionally-vulnerable code the pipeline detects, among others: hardcoded
fleet credentials, an OS command-injection path, insecure model
deserialization, an unsafe YAML loader, a weak hash, outdated dependencies, and
an end-of-life container base image — and the policy gate **blocks the build**.
After remediation the same pipeline passes.

## Scope and limitations

This is a course project. The telemetry data is synthetic, the vulnerabilities
are planted for demonstration, and the "fleet" infrastructure is simulated. The
focus is the DevSecOps workflow — integrating and enforcing security controls in
CI/CD — rather than the detector's modelling accuracy.
