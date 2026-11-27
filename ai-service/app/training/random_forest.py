from pathlib import Path

import joblib

from sklearn.ensemble import RandomForestClassifier

from app.training.trainer import BaseTrainer


class RandomForestTrainer(BaseTrainer):

    def __init__(self):

        self.model = RandomForestClassifier(

            n_estimators=200,

            random_state=42,

            n_jobs=-1,

            class_weight="balanced"

        )

    def train(
        self,
        X_train,
        y_train
    ):

        print("\nTraining Random Forest...\n")

        self.model.fit(
            X_train,
            y_train
        )

        output = (
            Path(__file__)
            .resolve()
            .parents[2]
            / "saved_models"
            / "rf_v1.joblib"
        )

        joblib.dump(
            self.model,
            output
        )

        print(
            "Random Forest Saved."
        )

    def predict(
        self,
        X_test
    ):

        return self.model.predict(
            X_test
        )