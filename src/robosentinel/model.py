"""Unsupervised anomaly-detection model for robot/UAV telemetry."""
from __future__ import annotations

import pickle
from pathlib import Path

import numpy as np
from sklearn.ensemble import IsolationForest


class TelemetryAnomalyModel:
    """Thin wrapper around scikit-learn's IsolationForest.

    An isolation forest isolates anomalous points with shorter average tree
    paths, which suits high-rate telemetry where labelled faults are scarce.
    """

    def __init__(self, contamination: float = 0.05, random_state: int = 42):
        self._clf = IsolationForest(
            n_estimators=200,
            contamination=contamination,
            random_state=random_state,
        )
        self.fitted = False

    def fit(self, X: np.ndarray) -> "TelemetryAnomalyModel":
        self._clf.fit(X)
        self.fitted = True
        return self

    def score(self, X: np.ndarray) -> np.ndarray:
        """Higher = more normal; lower (more negative) = more anomalous."""
        return self._clf.decision_function(X)

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Return +1 for inliers and -1 for anomalies."""
        return self._clf.predict(X)

    def save(self, path: str) -> None:
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        with open(path, "wb") as fh:
            pickle.dump(self._clf, fh)

    @classmethod
    def load(cls, path: str) -> "TelemetryAnomalyModel":
        """Load a previously trained detector artifact.

        Model artifacts are distributed through the fleet model registry and
        loaded on the vehicle at boot.
        (Flagged in security review: CWE-502 Deserialization of Untrusted
        Data -- unpickling executes arbitrary code if the artifact is tampered
        with in transit or in the registry.)
        """
        obj = cls()
        with open(path, "rb") as fh:
            obj._clf = pickle.load(fh)
        obj.fitted = True
        return obj
