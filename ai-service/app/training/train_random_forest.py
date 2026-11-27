from pathlib import Path
import json

import joblib
import pandas as pd

from app.training.random_forest import (
    RandomForestTrainer,
)

from app.training.metrics import Metrics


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


def save_metrics(metrics):

    with open(
        SAVE_DIR / "metrics.json",
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            metrics,
            file,
            indent=4,
        )


def save_metadata():

    metadata = {

        "model":

        "Random Forest",

        "version":

        "v1",

        "dataset":

        "CICIDS2017",

        "features":

        78,

        "classes":

        15,

    }

    with open(
        SAVE_DIR / "metadata.json",
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            metadata,
            file,
            indent=4,
        )


def save_feature_importance(
    trainer,
    feature_names,
):

    importance = pd.DataFrame({

        "Feature":

        feature_names,

        "Importance":

        trainer.model.feature_importances_

    })

    importance.sort_values(

        "Importance",

        ascending=False,

        inplace=True

    )

    importance.to_csv(

        SAVE_DIR
        / "feature_importance.csv",

        index=False,

    )


def main():

    print(
        "\n========== RANDOM FOREST TRAINING ==========\n"
    )

    X_train = load("X_train")

    X_test = load("X_test")

    y_train = load("y_train")

    y_test = load("y_test")

    trainer = RandomForestTrainer()

    trainer.train(
        X_train,
        y_train,
    )

    predictions = trainer.predict(
        X_test
    )

    metrics = Metrics.evaluate(
        y_test,
        predictions,
    )

    save_metrics(metrics)

    save_metadata()

    save_feature_importance(
        trainer,
        X_train.columns,
    )

    print("\n========== SUMMARY ==========\n")

    for key, value in metrics.items():

        print(
            f"{key.capitalize():12}: {value:.6f}"
        )

    print("\nModel saved successfully.")

    print(
        "Metrics saved successfully."
    )

    print(
        "Feature importance exported."
    )


if __name__ == "__main__":
    main()