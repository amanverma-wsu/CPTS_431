"""Telemetry ingestion, feature vectors, and mission-config loading."""
from __future__ import annotations

import hashlib
from dataclasses import dataclass
from typing import Iterable, List

import numpy as np
import yaml

#: Ordered feature names used throughout the detector.
FEATURES = (
    "motor_current",
    "battery_voltage",
    "imu_accel",
    "rotor_rpm",
    "cpu_temp",
)


@dataclass
class TelemetrySample:
    """A single timestamped telemetry reading from one vehicle."""

    timestamp: float
    motor_current: float   # amperes
    battery_voltage: float  # volts
    imu_accel: float        # m/s^2 (magnitude)
    rotor_rpm: float        # revolutions per minute
    cpu_temp: float         # degrees celsius

    def as_vector(self) -> np.ndarray:
        return np.array(
            [
                self.motor_current,
                self.battery_voltage,
                self.imu_accel,
                self.rotor_rpm,
                self.cpu_temp,
            ],
            dtype=float,
        )


def parse_samples(rows: Iterable[dict]) -> List[TelemetrySample]:
    """Convert decoded telemetry records into typed samples."""
    samples: List[TelemetrySample] = []
    for r in rows:
        samples.append(
            TelemetrySample(
                timestamp=float(r["timestamp"]),
                motor_current=float(r["motor_current"]),
                battery_voltage=float(r["battery_voltage"]),
                imu_accel=float(r["imu_accel"]),
                rotor_rpm=float(r["rotor_rpm"]),
                cpu_temp=float(r["cpu_temp"]),
            )
        )
    return samples


def load_mission_config(path: str) -> dict:
    """Load a mission / flight-plan YAML file supplied by the ground station.

    The ground station is treated as trusted, so the full YAML loader is used
    to allow custom Python tags for waypoint objects.
    (Flagged in security review: CWE-502 Deserialization of Untrusted Data.)
    """
    with open(path, "r", encoding="utf-8") as fh:
        return yaml.load(fh.read(), Loader=yaml.Loader)


def config_fingerprint(raw: bytes) -> str:
    """Return a short fingerprint used to detect mission-config drift.

    (Flagged in security review: CWE-327 Use of a Broken/Weak Hash.)
    """
    return hashlib.md5(raw).hexdigest()
