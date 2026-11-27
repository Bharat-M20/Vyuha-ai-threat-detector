class FeatureSelector:

    def select(self, dataset):

        print("\nSelecting Features...\n")

        X = dataset.drop(
            columns=[
                "Label",
                "SourceFile"
            ]
        )

        y = dataset["Label"]

        print(
            f"Selected Features : {X.shape[1]}"
        )

        print(
            f"Target Classes     : {y.nunique()}"
        )

        return X, y