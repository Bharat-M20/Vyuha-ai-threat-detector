class RiskCalculator:

    def calculate(

        self,

        confidence,

        anomaly,

    ):

        score = confidence

        if anomaly:

            score += 25

        return min(score, 100)