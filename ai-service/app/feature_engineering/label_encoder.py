from sklearn.preprocessing import LabelEncoder

import joblib
from pathlib import Path


class ThreatLabelEncoder:

    def __init__(self):

        self.encoder = LabelEncoder()

        self.output_path = (
            Path(__file__)
            .resolve()
            .parents[2]
            / "saved_models"
            / "label_encoder.joblib"
        )

    def fit_transform(self, labels):

        encoded = self.encoder.fit_transform(labels)

        joblib.dump(
            self.encoder,
            self.output_path
        )

        print(
            "\nLabel Encoder Saved"
        )

        print(
            self.encoder.classes_
        )

        return encoded