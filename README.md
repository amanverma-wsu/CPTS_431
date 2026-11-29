# RoboSentinel: Secure CI/CD Pipeline for a CPS/ML Telemetry Detector

Course project for CPTS 431 (Security Analytics and DevSecOps). RoboSentinel is
an anomaly-detection service for robotic and UAV telemetry. It is wrapped in a
CI/CD pipeline that runs a set of security checks on every change and blocks the
build when the checks find a problem. The application contains intentionally
planted vulnerabilities (listed in
[`docs/planted_vulnerabilities.md`](docs/planted_vulnerabilities.md)) so that
each pipeline stage has a real defect to detect.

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
 | Container scan    | ->| Policy-as-code gate (OPA/Conftest)|  -> pass or FAIL
 | Trivy image       |   | Dockerfile hygiene + severity    |
 +-------------------+   +----------------------------------+
```

Every scanner writes a report artifact. The policy-as-code gate is the step that
decides whether the build proceeds. It fails the build when the Dockerfile
breaks a container-hygiene rule or when any aggregated finding reaches the
blocking severity level.

## Repository layout

```
src/robosentinel/      application (telemetry, model, engine, controller, cli)
tests/                 unit tests (pytest)
requirements.txt       pinned production deps (outdated on purpose for SCA)
Dockerfile             container image (end-of-life base on purpose for scanning)
policy/                OPA/Rego policies (dockerfile.rego, severity.rego)
scripts/               findings aggregator for the policy gate
.github/workflows/     the secure-cicd GitHub Actions pipeline
docs/                  planted-vuln catalog, scan evidence, report, slides
```

## Running locally

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt

# unit tests
PYTHONPATH=src python -m pytest -q

# run the detector
PYTHONPATH=src python -m robosentinel.cli demo
```

### Running the security stages

```bash
bandit -r src                                 # SAST
gitleaks detect --source . --no-git           # secrets
syft scan dir:. -o spdx-json                  # SBOM
python scripts/aggregate_findings.py          # normalize findings
conftest test Dockerfile --policy policy/dockerfile.rego
conftest test reports/findings.json --policy policy/severity.rego
```

## Results

The captured scanner output is in [`docs/evidence/`](docs/evidence/). On the
planted-vulnerability code the pipeline detects the hardcoded fleet credentials,
the OS command-injection path, the insecure model deserialization, the unsafe
YAML loader, the weak hash, the outdated dependencies (including transitively
pulled packages such as `urllib3 1.23` and `idna 2.7`), and the end-of-life
container base image. The policy gate then fails the build.

The build failing on this code is the intended behavior. It shows that the gate
stops an insecure change rather than only reporting it. After the code is fixed
(argument-vector subprocess call, `yaml.safe_load`, SHA-256, secrets moved to
the environment, upgraded dependencies, a current non-root base image), the same
pipeline passes.

The same hardcoded credential is caught by three separate stages: Gitleaks and
Bandit on the source, and Trivy inside the built image. A secret that gets past
one check is still caught by another before release.

## Scope and limitations

This is a course project. The telemetry is synthetic, the vulnerabilities are
planted for demonstration, and the fleet infrastructure is simulated. The work
is about the DevSecOps workflow of integrating and enforcing security checks in
CI/CD, not about the accuracy of the detector.
