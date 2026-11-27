class DatasetAnalyzer:

    def analyze(self, dataset):

        print("\n========== DATASET SUMMARY ==========\n")

        print(f"Rows    : {dataset.shape[0]}")
        print(f"Columns : {dataset.shape[1]}")

        print("\n========== LABEL DISTRIBUTION ==========\n")

        label_counts = (
            dataset["Label"]
            .value_counts()
            .sort_values(ascending=False)
        )

        print(label_counts)

        print(
            f"\nTotal Classes : {len(label_counts)}"
        )

        return label_counts