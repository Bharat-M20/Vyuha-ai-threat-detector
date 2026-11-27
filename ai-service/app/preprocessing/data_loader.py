from pathlib import Path
import pandas as pd
from app.preprocessing.cleaner import DataCleaner
from app.preprocessing.analyzer import DatasetAnalyzer
from app.feature_engineering.pipeline import FeaturePipeline

class CICIDSDataLoader:

    def __init__(self):
        self.dataset_path = (
            Path(__file__).resolve().parents[2]
            / "datasets"
            / "raw"
        )

    def list_csv_files(self):
        return sorted(
            self.dataset_path.glob("*.csv")
        )

    def load_dataset(self):

        dataframes = []

        files = self.list_csv_files()

        if not files:
            raise FileNotFoundError(
                "No CSV files found in datasets/raw."
            )

        print(f"\nLoading {len(files)} dataset files...\n")

        for file in files:

            print(f"Reading: {file.name}")

            df = pd.read_csv(
                file,
                low_memory=False
            )

            df.columns = df.columns.str.strip()

            df["SourceFile"] = file.name

            dataframes.append(df)

        dataset = pd.concat(
            dataframes,
            ignore_index=True
        )

        print("\nDataset Loaded Successfully")

        print(f"Rows    : {dataset.shape[0]}")
        print(f"Columns : {dataset.shape[1]}")

        return dataset

def main():

    loader = CICIDSDataLoader()

    cleaner = DataCleaner()

    analyzer = DatasetAnalyzer()

    pipeline = FeaturePipeline()

    dataset = loader.load_dataset()

    dataset = cleaner.clean(dataset)

    analyzer.analyze(dataset)

    X_train, X_test, y_train, y_test = (
        pipeline.process(dataset)
    )

    print("\n========== DATA SPLIT ==========\n")

    print(
        f"Training Samples : {len(X_train)}"
    )

    print(
        f"Testing Samples  : {len(X_test)}"
    )
    
if __name__ == "__main__":
    main()