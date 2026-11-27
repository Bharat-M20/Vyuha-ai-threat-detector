from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from app.training.xgboost_model import XGBoostTrainer
from app.training.metrics import Metrics

SAVE_DIR = Path(__file__).resolve().parents[2] / "saved_models"

def load(name):
    return joblib.load(SAVE_DIR / f"{name}.joblib")

def save_metrics(metrics):
    with open(SAVE_DIR / "metrics_xgb.json", "w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=4)

def save_feature_importance(trainer, feature_names):
    importance = pd.DataFrame({
        "Feature": feature_names,
        "Importance": trainer.model.feature_importances_
    })
    importance.sort_values("Importance", ascending=False, inplace=True)
    importance.to_csv(SAVE_DIR / "feature_importance_xgb.csv", index=False)

def main():
    print("\n========== XGBOOST MODEL TRAINING ==========\n")
    X_train = load("X_train")
    X_test = load("X_test")
    y_train = np.array(load("y_train"))
    y_test = np.array(load("y_test"))

    print(f"Total training samples: {len(X_train):,}")

    indices_to_include = []
    for cls in range(15):
        cls_idx = np.where(y_train == cls)[0]
        if len(cls_idx) > 0:
            sample_size = min(len(cls_idx), 25000)
            chosen = np.random.choice(cls_idx, size=sample_size, replace=False)
            indices_to_include.extend(chosen)
            print(f"Class {cls:2d}: selected {len(chosen):6d} samples")

    indices_to_include = np.array(indices_to_include)
    np.random.shuffle(indices_to_include)
    print(f"Total training slice: {len(indices_to_include):,} samples")

    X_train_sub = X_train.iloc[indices_to_include]
    y_train_sub = y_train[indices_to_include]

    trainer = XGBoostTrainer()
    trainer.train(X_train_sub, y_train_sub)

    # Test sample
    test_indices = []
    for cls in range(15):
        cls_idx = np.where(y_test == cls)[0]
        if len(cls_idx) > 0:
            sample_size = min(len(cls_idx), 5000)
            chosen = np.random.choice(cls_idx, size=sample_size, replace=False)
            test_indices.extend(chosen)

    test_indices = np.array(test_indices)
    X_test_eval = X_test.iloc[test_indices]
    y_test_eval = y_test[test_indices]

    print("\nEvaluating XGBoost model on test dataset...")
    predictions = trainer.predict(X_test_eval)
    metrics = Metrics.evaluate(y_test_eval, predictions)

    save_metrics(metrics)
    save_feature_importance(trainer, X_train.columns)

    print("\n========== XGBOOST EVALUATION SUMMARY ==========\n")
    for key, value in metrics.items():
        print(f"{key.capitalize():12}: {value:.6f}")

    print("\nXGBoost training & evaluation complete.\n")

if __name__ == "__main__":
    main()
