from robosentinel.telemetry import (
    FEATURES,
    config_fingerprint,
    parse_samples,
)


def test_parse_samples_builds_vectors():
    rows = [
        {
            "timestamp": 1.0,
            "motor_current": 4.1,
            "battery_voltage": 22.1,
            "imu_accel": 9.8,
            "rotor_rpm": 6500,
            "cpu_temp": 54,
        }
    ]
    samples = parse_samples(rows)
    assert len(samples) == 1
    assert samples[0].as_vector().shape == (len(FEATURES),)


def test_fingerprint_is_stable():
    assert config_fingerprint(b"mission-A") == config_fingerprint(b"mission-A")
    assert config_fingerprint(b"mission-A") != config_fingerprint(b"mission-B")
