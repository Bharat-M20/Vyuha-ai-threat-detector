from pathlib import Path
import json
import joblib

SAVE_DIR = Path(__file__).resolve().parents[2] / "saved_models"

class ModelLoader:

    def __init__(self):
        self.random_forest = joblib.load(SAVE_DIR / "rf_v1.joblib")
        self.isolation_forest = joblib.load(SAVE_DIR / "isolation_forest_v1.joblib")
        self.label_encoder = joblib.load(SAVE_DIR / "label_encoder.joblib")
        self.feature_names = joblib.load(SAVE_DIR / "feature_names.joblib")

        xgb_path = SAVE_DIR / "xgb_v1.joblib"
        if xgb_path.exists():
            self.xgboost = joblib.load(xgb_path)
        else:
            self.xgboost = None

        rf_metrics_path = SAVE_DIR / "metrics.json"
        if rf_metrics_path.exists():
            with open(rf_metrics_path, "r") as f:
                self.rf_metrics = json.load(f)
        else:
            self.rf_metrics = {}

        xgb_metrics_path = SAVE_DIR / "metrics_xgb.json"
        if xgb_metrics_path.exists():
            with open(xgb_metrics_path, "r") as f:
                self.xgb_metrics = json.load(f)
        else:
            self.xgb_metrics = {}