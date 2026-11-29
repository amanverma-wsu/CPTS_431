# NOTE: this base image is intentionally outdated/end-of-life so that the
# container-scanning stage has real OS-package advisories to report
# (see docs/planted_vulnerabilities.md). The remediated Dockerfile would pin a
# current slim image, add a non-root user, and drop build tooling.
FROM python:3.9-slim-buster

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY src/ ./src/
COPY config/ ./config/

ENV PYTHONPATH=/app/src
CMD ["python", "-m", "robosentinel.cli", "demo"]
