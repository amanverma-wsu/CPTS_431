# Planted Vulnerabilities

The RoboSentinel sample application contains deliberately introduced security
weaknesses so that each stage of the secure CI/CD pipeline has a concrete,
realistic defect to detect. Each weakness mirrors a mistake that commonly
appears in machine-learning and robotics (CPS) codebases.

| # | Weakness | CWE | Location | Detected by | Severity |
|---|----------|-----|----------|-------------|----------|
| 1 | Hardcoded cloud access key | CWE-798 | `src/robosentinel/config.py:20` | Gitleaks (`aws-access-token`) | High |
| 2 | Hardcoded API secret | CWE-798 | `src/robosentinel/config.py:21` | Gitleaks (`generic-api-key`), Bandit `B105` | Low |
| 3 | OS command injection (`shell=True`) | CWE-78 | `src/robosentinel/controller.py:19` | Bandit `B602`, Semgrep | **High** |
| 4 | Insecure deserialization (pickle) | CWE-502 | `src/robosentinel/model.py:56` | Bandit `B301`/`B403` | Medium |
| 5 | Unsafe YAML load | CWE-502 / CWE-20 | `src/robosentinel/telemetry.py:70` | Bandit `B506`, Semgrep | Medium |
| 6 | Weak hash for integrity (MD5) | CWE-327 | `src/robosentinel/telemetry.py:76` | Bandit `B324` | **High** |
| 7 | Known-vulnerable dependencies | CWE-1104 / CWE-937 | `requirements.txt` | pip-audit, Grype, Trivy (SCA) | varies |
| 8 | End-of-life base image, runs as root | CWE-1104 / CWE-250 | `Dockerfile` | Conftest (policy), Trivy (image) | High |

## Why these, for a CPS / ML project

- **Insecure deserialization (pickle)** is endemic to ML: trained models are
  routinely distributed as pickle artifacts, and loading a tampered artifact
  executes attacker code on the vehicle at boot.
- **Unsafe YAML load** reflects robotics/ROS configuration files and mission
  plans that are parsed with the full loader.
- **Command injection** models the actuator/motor bridge dispatch path, where
  operator-supplied identifiers reach a shell.
- **Hardcoded fleet credentials** model the common habit of committing broker
  passwords and cloud keys for "bench testing".
- **Outdated dependencies and base image** model the long-lived, rarely-patched
  software stacks typical of fielded robotic systems.

## Remediation (summarized)

| # | Fix |
|---|-----|
| 1-2 | Move secrets to environment / secrets manager; rotate; add Gitleaks pre-commit hook |
| 3 | Use argument-vector `subprocess.run([...], shell=False)` (`safe_dispatch_actuator`) |
| 4 | Replace pickle with a safe format; verify artifact signature before load |
| 5 | Use `yaml.safe_load` |
| 6 | Use SHA-256 (`hashlib.sha256`) |
| 7 | Upgrade to patched versions (see `requirements-dev.txt` for supported pins) |
| 8 | Pin a current slim base image, add a non-root `USER`, drop build tooling |
