"""Synthetic telemetry generation for tests and offline demos.

Nominal samples model a healthy multirotor in cruise; anomalous samples model
compound faults (motor overcurrent, battery sag, thermal runaway, RPM loss).
"""
from __future__ import annotations

from typing import List

import numpy as np

from .telemetry import TelemetrySample


def generate_nominal(n: int, seed: int = 0) -> List[TelemetrySample]:
    rng = np.random.default_rng(seed)
    samples: List[TelemetrySample] = []
    t = 0.0
    for _ in range(n):
        t += 0.1
        samples.append(
            TelemetrySample(
                timestamp=t,
                motor_current=float(rng.normal(4.0, 0.3)),
                battery_voltage=float(rng.normal(22.2, 0.2)),
                imu_accel=float(rng.normal(9.81, 0.15)),
                rotor_rpm=float(rng.normal(6500, 120)),
                cpu_temp=float(rng.normal(55.0, 2.0)),
            )
        )
    return samples


def generate_anomalies(n: int, seed: int = 1) -> List[TelemetrySample]:
    rng = np.random.default_rng(seed)
    samples: List[TelemetrySample] = []
    t = 0.0
    for _ in range(n):
        t += 0.1
        samples.append(
            TelemetrySample(
                timestamp=t,
                motor_current=float(rng.normal(9.5, 0.8)),    # overcurrent
                battery_voltage=float(rng.normal(18.0, 0.6)),  # voltage sag
                imu_accel=float(rng.normal(14.0, 1.0)),        # violent motion
                rotor_rpm=float(rng.normal(3200, 400)),        # rpm collapse
                cpu_temp=float(rng.normal(82.0, 3.0)),         # thermal
            )
        )
    return samples
