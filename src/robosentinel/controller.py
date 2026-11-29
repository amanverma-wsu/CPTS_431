"""Actuator command dispatch for the robotics platform.

When the detector raises a critical anomaly it can trigger a safe-stop or
return-to-home by dispatching a command to the motor-bridge node.
"""
from __future__ import annotations

import subprocess


def dispatch_actuator(command: str, target_id: str) -> int:
    """Send a low-level actuator command to a motor-controller node.

    (Flagged in security review: CWE-78 OS Command Injection -- the caller
    supplied ``target_id`` is interpolated into a shell command run with
    ``shell=True``.)
    """
    cmd = f"ros2 run motor_bridge send --id {target_id} --cmd {command}"
    proc = subprocess.run(cmd, shell=True)  # noqa: S602  (intentional finding)
    return proc.returncode


def safe_dispatch_actuator(command: str, target_id: str) -> int:
    """Hardened dispatch used after remediation.

    Uses an argument vector with ``shell=False`` so that operator-supplied
    identifiers can never be interpreted by a shell.
    """
    return subprocess.run(
        ["ros2", "run", "motor_bridge", "send",
         "--id", target_id, "--cmd", command],
        shell=False,
    ).returncode
