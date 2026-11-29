from robosentinel.engine import DetectionEngine, build_matrix
from robosentinel.model import TelemetryAnomalyModel
from robosentinel.synthetic import generate_anomalies, generate_nominal


def test_model_separates_nominal_from_faults():
    model = TelemetryAnomalyModel(contamination=0.02).fit(
        build_matrix(generate_nominal(800, seed=0))
    )
    engine = DetectionEngine(model)

    nominal = engine.evaluate(generate_nominal(200, seed=11))
    faults = engine.evaluate(generate_anomalies(200, seed=11))

    assert engine.anomaly_rate(nominal) < 0.15
    assert engine.anomaly_rate(faults) > 0.80


def test_save_load_roundtrip(tmp_path):
    X = build_matrix(generate_nominal(300, seed=3))
    model = TelemetryAnomalyModel().fit(X)
    path = tmp_path / "anomaly.pkl"
    model.save(str(path))

    loaded = TelemetryAnomalyModel.load(str(path))
    assert loaded.predict(X).shape[0] == X.shape[0]
