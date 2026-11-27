import numpy as np
import pandas as pd


class DataCleaner:

    def clean(self, dataset):

        print("\nCleaning Dataset...\n")

        dataset.columns = (
            dataset.columns.str.strip()
        )

        dataset.replace(
            [np.inf, -np.inf],
            np.nan,
            inplace=True,
        )

        before = len(dataset)

        dataset.dropna(inplace=True)

        after = len(dataset)

        print(
            f"Removed {before-after} invalid rows."
        )

        print(
            f"Remaining Rows: {after}"
        )

        return dataset