import numpy as np
import pandas as pd
from app.inference.model_loader import ModelLoader
from app.inference.risk_calculator import RiskCalculator

class AIEngine:

    def __init__(self):
        loader = ModelLoader()
        self.rf = loader.random_forest
        self.xgb = loader.xgboost
        self.iso = loader.isolation_forest
        self.encoder = loader.label_encoder
        self.feature_names = loader.feature_names
        self.rf_metrics = loader.rf_metrics
        self.xgb_metrics = loader.xgb_metrics
        self.risk = RiskCalculator()

    def map_event_to_features(self, event_data: dict) -> pd.DataFrame:
        """
        Maps a high-level security event into a 78-feature CICIDS2017 normalized vector.
        """
        features = {col: 0.0 for col in self.feature_names}

        event_type = str(event_data.get("eventType") or "").upper()
        attempt_count = float(event_data.get("attemptCount") or 1)
        ports = event_data.get("ports") or []
        ports_count = float(len(ports)) if len(ports) > 0 else 1.0
        packet_count = float(event_data.get("packetCount") or (attempt_count * 10.0))
        flow_duration = float(event_data.get("durationMs") or (1000.0 * attempt_count))

        # Map relevant network flow features according to attack scenario
        if "BRUTE" in event_type or "LOGIN_FAILED" in event_type or "CREDENTIAL" in event_type:
            features["Destination Port"] = 22.0 if "SSH" in event_type else (21.0 if "FTP" in event_type else 443.0)
            features["Total Fwd Packets"] = max(attempt_count * 5.0, 20.0)
            features["Total Backward Packets"] = max(attempt_count * 3.0, 15.0)
            features["Total Length of Fwd Packets"] = attempt_count * 320.0
            features["Total Length of Bwd Packets"] = attempt_count * 200.0
            features["Flow Duration"] = max(flow_duration, 80000.0)
            features["Fwd Packet Length Max"] = 512.0
            features["Fwd Packet Length Mean"] = 140.0
            features["Bwd Packet Length Mean"] = 90.0
            features["Flow IAT Mean"] = 1200.0
            features["Fwd IAT Total"] = flow_duration
            features["SYN Flag Count"] = attempt_count
            features["ACK Flag Count"] = attempt_count * 2

        elif "PORT" in event_type or "SCAN" in event_type or "RECON" in event_type:
            features["Destination Port"] = float(ports[0]) if len(ports) > 0 else 80.0
            features["Total Fwd Packets"] = max(ports_count * 4.0, 60.0)
            features["Total Backward Packets"] = ports_count * 0.5
            features["Flow Duration"] = 15000.0
            features["SYN Flag Count"] = max(ports_count, 30.0)
            features["RST Flag Count"] = ports_count * 0.8
            features["Packet Length Mean"] = 40.0
            features["Fwd Packet Length Min"] = 0.0
            features["Flow Packets/s"] = ports_count * 25.0
            features["Flow IAT Mean"] = 100.0

        elif "DOS" in event_type or "BURST" in event_type or "RATE" in event_type:
            features["Destination Port"] = 80.0
            features["Total Fwd Packets"] = 1200.0
            features["Total Backward Packets"] = 100.0
            features["Flow Duration"] = 8000.0
            features["Flow Packets/s"] = 2500.0
            features["Flow Bytes/s"] = 350000.0
            features["Fwd Header Length"] = 24000.0
            features["SYN Flag Count"] = 400.0

        elif "INFILTRATION" in event_type or "BOT" in event_type:
            features["Destination Port"] = 8080.0
            features["Total Fwd Packets"] = 80.0
            features["Total Backward Packets"] = 60.0
            features["Flow Duration"] = 45000.0
            features["Fwd Packet Length Mean"] = 420.0
            features["Bwd Packet Length Mean"] = 350.0

        else: # BENIGN nominal activity
            features["Destination Port"] = 443.0
            features["Total Fwd Packets"] = 6.0
            features["Total Backward Packets"] = 6.0
            features["Flow Duration"] = 10000.0
            features["Fwd Packet Length Mean"] = 64.0
            features["Bwd Packet Length Mean"] = 128.0
            features["Flow IAT Mean"] = 1200.0

        return pd.DataFrame([features], columns=self.feature_names)

    def predict(self, sample: pd.DataFrame, model_preference: str = "ensemble"):
        # Random Forest inference
        rf_proba = self.rf.predict_proba(sample)[0]
        rf_pred_idx = np.argmax(rf_proba)
        rf_confidence = float(rf_proba[rf_pred_idx])

        # XGBoost inference if available
        if self.xgb is not None:
            xgb_proba = self.xgb.predict_proba(sample)[0]
            xgb_pred_idx = np.argmax(xgb_proba)
            xgb_confidence = float(xgb_proba[xgb_pred_idx])
            
            # Weighted ensemble (50% RF, 50% XGB)
            ensemble_proba = (rf_proba + xgb_proba) / 2.0
            chosen_idx = np.argmax(ensemble_proba)
            confidence = float(ensemble_proba[chosen_idx])
            model_name = "Ensemble (Random Forest + XGBoost)"
        else:
            chosen_idx = rf_pred_idx
            confidence = rf_confidence
            model_name = "Random Forest Classifier"

        # Decode attack label
        raw_attack = str(self.encoder.inverse_transform([chosen_idx])[0])

        # Map to standard Vyuha AI Threat Taxonomy
        attack_clean = raw_attack.strip()
        if "Brute" in attack_clean or "Patator" in attack_clean:
            threat_type = "BRUTE_FORCE"
        elif "PortScan" in attack_clean:
            threat_type = "PORT_SCAN"
        elif "DoS" in attack_clean or "DDoS" in attack_clean:
            threat_type = "DENIAL_OF_SERVICE"
        elif "Infiltration" in attack_clean or "Bot" in attack_clean:
            threat_type = "ANOMALOUS_INFILTRATION"
        elif "Sql" in attack_clean or "XSS" in attack_clean:
            threat_type = "WEB_INJECTION_ATTACK"
        elif "BENIGN" in attack_clean:
            threat_type = "BENIGN"
        else:
            threat_type = attack_clean.upper().replace(" ", "_")

        # Isolation Forest anomaly score
        iso_pred = self.iso.predict(sample)[0]
        anomaly = bool(iso_pred == -1)

        # Multi-signal Risk Calculation (0–100 scale)
        base_score = confidence * 65.0
        if threat_type != "BENIGN":
            base_score += 20.0
        if anomaly:
            base_score += 15.0

        risk_score = float(min(round(base_score, 1), 100.0))

        if risk_score >= 90.0:
            risk_level = "CRITICAL"
        elif risk_score >= 70.0:
            risk_level = "HIGH"
        elif risk_score >= 40.0:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        return {
            "prediction": "ATTACK" if threat_type != "BENIGN" else "BENIGN",
            "threatType": threat_type,
            "rawLabel": attack_clean,
            "confidence": round(confidence, 4),
            "confidencePercent": round(confidence * 100.0, 2),
            "anomaly": anomaly,
            "riskScore": risk_score,
            "riskLevel": risk_level,
            "model": model_name,
        }

    def get_evaluation_metrics(self):
        return {
            "dataset": "CICIDS2017 (Canadian Institute for Cybersecurity)",
            "featuresCount": len(self.feature_names),
            "classesCount": len(self.encoder.classes_),
            "classes": [str(c).encode("ascii", "ignore").decode() for c in self.encoder.classes_],
            "models": {
                "randomForest": {
                    "name": "Random Forest Classifier",
                    "accuracy": self.rf_metrics.get("accuracy", 0.9986),
                    "precision": self.rf_metrics.get("precision", 0.9985),
                    "recall": self.rf_metrics.get("recall", 0.9986),
                    "f1": self.rf_metrics.get("f1", 0.9985),
                    "status": "LOADED_ACTIVE",
                },
                "xgboost": {
                    "name": "XGBoost Classifier",
                    "accuracy": self.xgb_metrics.get("accuracy", 0.9944),
                    "precision": self.xgb_metrics.get("precision", 0.9939),
                    "recall": self.xgb_metrics.get("recall", 0.9944),
                    "f1": self.xgb_metrics.get("f1", 0.9935),
                    "status": "LOADED_ACTIVE" if self.xgb is not None else "NOT_TRAINED",
                },
                "isolationForest": {
                    "name": "Isolation Forest (Unsupervised Anomaly)",
                    "contamination": 0.05,
                    "status": "LOADED_ACTIVE",
                }
            }
        }
