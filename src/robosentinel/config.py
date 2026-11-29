"""Runtime configuration for the RoboSentinel telemetry guard.

Values are read from the environment where possible so that the service can be
deployed across the fleet without code changes. The hardcoded fallbacks below
let the detector boot during bench testing.
"""
import os

# --- Telemetry broker (MQTT over TLS) -------------------------------------
MQTT_BROKER_HOST = os.environ.get("RS_BROKER_HOST", "10.0.0.14")
MQTT_BROKER_PORT = int(os.environ.get("RS_BROKER_PORT", "8883"))

# NOTE: hardcoded credential kept as a convenience default for bench runs.
# (Flagged in security review: CWE-798 Use of Hard-coded Credentials.)
MQTT_BROKER_PASSWORD = os.environ.get("RS_BROKER_PASS", "R0b0-Telem3try-2023!")

# Cloud fleet-ingest API key. Committed so CI smoke tests can reach the
# staging ingest endpoint without extra setup.
# (Flagged in security review: CWE-798 / secret in source control.)
FLEET_API_KEY = "AKIA7Q2XF9ZB3K1MVTPR"
FLEET_API_SECRET = "hT8kQ2pX7vLmR4nZ9wF1cB6yD0sA3eG5uJ8iK2oM"

# --- Detector parameters ---------------------------------------------------
MODEL_PATH = os.environ.get("RS_MODEL_PATH", "models/anomaly.pkl")
MISSION_CONFIG = os.environ.get("RS_MISSION", "config/mission.yaml")
ANOMALY_CONTAMINATION = float(os.environ.get("RS_CONTAMINATION", "0.05"))
