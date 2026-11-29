"""End-to-end detection engine wiring telemetry to the anomaly model."""
from __future__ import annotations

from typing import Dict, List

import numpy as np

from .model import TelemetryAnomalyModel
from .telemetry import TelemetrySample


def build_matrix(samples: List[TelemetrySample]) -> np.ndarray:
    """Stack typed samples into an (n_samples, n_features) matrix."""
    return np.vstack([s.as_vector() for s in samples])


class DetectionEngine:
    """Applies a trained model to incoming telemetry and labels each sample."""

    def __init__(self, model: TelemetryAnomalyModel):
        self.model = model

    def evaluate(self, samples: List[TelemetrySample]) -> List[Dict]:
        X = build_matrix(samples)
        preds = self.model.predict(X)
        scores = self.model.score(X)
        results: List[Dict] = []
        for i, (s, p, sc) in enumerate(zip(samples, preds, scores)):
            results.append(
                {
                    "index": i,
                    "timestamp": s.timestamp,
                    "anomaly": bool(p == -1),
                    "score": float(sc),
                }
            )
        return results

    @staticmethod
    def anomaly_rate(results: List[Dict]) -> float:
        if not results:
            return 0.0
        return sum(r["anomaly"] for r in results) / len(results)
