from pathlib import Path
import joblib
from xgboost import XGBClassifier
from app.training.trainer import BaseTrainer


class XGBoostTrainer(BaseTrainer):

    def __init__(self):
        self.model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            n_jobs=-1,
            eval_metric="mlogloss",
            tree_method="hist",
        )

    def train(self, X_train, y_train):
        print("\nTraining XGBoost Classifier...\n")
        self.model.fit(X_train, y_train)

        output = (
            Path(__file__)
            .resolve()
            .parents[2]
            / "saved_models"
            / "xgb_v1.joblib"
        )

        joblib.dump(self.model, output)
        print("XGBoost Model Saved: xgb_v1.joblib")

    def predict(self, X_test):
        return self.model.predict(X_test)

    def predict_proba(self, X_test):
        return self.model.predict_proba(X_test)
