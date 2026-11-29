"""Command-line entry point for the RoboSentinel detector.

Usage:
    python -m robosentinel.cli demo
    python -m robosentinel.cli train --out models/anomaly.pkl
"""
from __future__ import annotations

import argparse

from . import __version__
from .engine import DetectionEngine, build_matrix
from .model import TelemetryAnomalyModel
from .synthetic import generate_anomalies, generate_nominal


def _train(out_path: str, contamination: float) -> None:
    train = generate_nominal(1000, seed=0)
    model = TelemetryAnomalyModel(contamination=contamination).fit(
        build_matrix(train)
    )
    model.save(out_path)
    print(f"trained detector saved to {out_path}")


def _demo(contamination: float) -> None:
    model = TelemetryAnomalyModel(contamination=contamination).fit(
        build_matrix(generate_nominal(1000, seed=0))
    )
    engine = DetectionEngine(model)
    nominal = engine.evaluate(generate_nominal(200, seed=9))
    faults = engine.evaluate(generate_anomalies(200, seed=9))
    print(f"RoboSentinel v{__version__}")
    print(f"  nominal stream  : anomaly rate = {engine.anomaly_rate(nominal):.3f}")
    print(f"  fault   stream  : anomaly rate = {engine.anomaly_rate(faults):.3f}")


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="robosentinel")
    parser.add_argument("--contamination", type=float, default=0.05)
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("demo")
    t = sub.add_parser("train")
    t.add_argument("--out", default="models/anomaly.pkl")

    args = parser.parse_args(argv)
    if args.cmd == "train":
        _train(args.out, args.contamination)
    elif args.cmd == "demo":
        _demo(args.contamination)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
