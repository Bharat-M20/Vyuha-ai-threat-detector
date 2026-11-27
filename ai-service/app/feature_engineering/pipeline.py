from app.feature_engineering.feature_selector import (
    FeatureSelector,
)

from app.feature_engineering.label_encoder import (
    ThreatLabelEncoder,
)

from app.preprocessing.splitter import (
    DatasetSplitter,
)


class FeaturePipeline:

    def process(
        self,
        dataset
    ):
        selector = FeatureSelector()

        encoder = ThreatLabelEncoder()

        splitter = DatasetSplitter()

        X, y = selector.select(dataset)

        y = encoder.fit_transform(y)

        return splitter.split(X, y)