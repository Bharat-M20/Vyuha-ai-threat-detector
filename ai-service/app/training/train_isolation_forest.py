from pathlib import Path
import json

import joblib
import numpy as np

from sklearn.ensemble import IsolationForest


SAVE_DIR = (
    Path(__file__)
    .resolve()
    .parents[2]
    / "saved_models"
)


def load(name):

    return joblib.load(
        SAVE_DIR / f"{name}.joblib"
    )


def main():

    print(
        "\n========== ISOLATION FOREST TRAINING ==========\n"
    )

    X_train = load("X_train")

    model = IsolationForest(

        contamination=0.02,

        random_state=42,

        n_estimators=200,

        n_jobs=-1,

    )

    model.fit(X_train)

    predictions = model.predict(X_train)

    anomalies = np.sum(predictions == -1)

    normal = np.sum(predictions == 1)

    joblib.dump(

        model,

        SAVE_DIR
        / "isolation_forest_v1.joblib"

    )

    metadata = {

        "model": "Isolation Forest",

        "version": "v1",

        "contamination": 0.02,

        "normal_samples": int(normal),

        "anomalies": int(anomalies)

    }

    with open(

        SAVE_DIR / "anomaly_threshold.json",

        "w",

        encoding="utf-8"

    ) as f:

        json.dump(

            metadata,

            f,

            indent=4

        )

    print("Isolation Forest trained successfully.\n")

    print(f"Normal Samples   : {normal:,}")

    print(f"Anomalies Found  : {anomalies:,}")

    print("\nModel Saved Successfully.")


if __name__ == "__main__":
    main()