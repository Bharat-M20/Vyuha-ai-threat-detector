from pathlib import Path

import joblib

from app.preprocessing.data_loader import (
    CICIDSDataLoader,
)

from app.preprocessing.cleaner import (
    DataCleaner,
)

from app.feature_engineering.pipeline import (
    FeaturePipeline,
)


OUTPUT_DIR = (
    Path(__file__)
    .resolve()
    .parents[2]
    / "saved_models"
)


def save(name, data):

    OUTPUT_DIR.mkdir(
        exist_ok=True
    )

    joblib.dump(
        data,
        OUTPUT_DIR / f"{name}.joblib"
    )

    print(
        f"Saved: {name}.joblib"
    )


def main():

    print("\n========== DATA PREPARATION ==========\n")

    loader = CICIDSDataLoader()

    cleaner = DataCleaner()

    pipeline = FeaturePipeline()

    dataset = loader.load_dataset()

    dataset = cleaner.clean(dataset)

    (
        X_train,
        X_test,
        y_train,
        y_test,
    ) = pipeline.process(dataset)

    
    feature_names = list(X_train.columns)
    
    save("feature_names", feature_names)
    
    save("X_train", X_train)

    save("X_test", X_test)

    save("y_train", y_train)

    save("y_test", y_test)

    print("\nDataset preparation completed.\n")

    print(
        f"Training Samples : {len(X_train):,}"
    )

    print(
        f"Testing Samples  : {len(X_test):,}"
    )


if __name__ == "__main__":
    main()