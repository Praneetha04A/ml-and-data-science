"""
BS-VF-2026
Machine Learning Prediction Engine

Purpose:
Predict future mutual fund NAV using historical data.

Algorithm:
Random Forest Regression

Features:
- Historical NAV
- Daily returns
- Moving averages
- Rolling volatility
- Momentum

Note:
Predictions are experimental estimates, not
guaranteed future investment returns.
"""

import os
import logging
import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

from sklearn.model_selection import TimeSeriesSplit

logging.basicConfig(level=logging.INFO)

MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "fund_prediction_model.pkl"
)


class FundPredictionModel:

    def __init__(self):
        self.model = RandomForestRegressor(
            n_estimators=200,
            max_depth=8,
            min_samples_split=5,
            random_state=42,
            n_jobs=-1
        )

        self.features = [
            "lag_1",
            "lag_2",
            "lag_3",
            "ma_7",
            "ma_30",
            "volatility_7",
            "momentum_7"
        ]

    def prepare_features(self, df):
        """Create time-series prediction features."""

        df = df.copy()

        df["date"] = pd.to_datetime(df["date"])

        df = df.sort_values("date")

        df["nav"] = pd.to_numeric(
            df["nav"],
            errors="coerce"
        )

        df = df.dropna(subset=["nav"])

        if (df["nav"] <= 0).any():
            raise ValueError("NAV must be positive.")

        df["lag_1"] = df["nav"].shift(1)
        df["lag_2"] = df["nav"].shift(2)
        df["lag_3"] = df["nav"].shift(3)

        df["ma_7"] = df["nav"].rolling(7).mean()

        df["ma_30"] = df["nav"].rolling(30).mean()

        returns = df["nav"].pct_change()

        df["volatility_7"] = returns.rolling(7).std()

        df["momentum_7"] = (
            df["nav"] / df["nav"].shift(7) - 1
        )

        df["target"] = df["nav"].shift(-1)

        return df.dropna().reset_index(drop=True)

    def train(self, df):
        """Train model using chronological validation."""

        prepared = self.prepare_features(df)

        if len(prepared) < 50:
            raise ValueError(
                "At least 50 valid observations are recommended."
            )

        X = prepared[self.features]
        y = prepared["target"]

        split = int(len(prepared) * 0.8)

        X_train, X_test = X.iloc[:split], X.iloc[split:]
        y_train, y_test = y.iloc[:split], y.iloc[split:]

        self.model.fit(X_train, y_train)

        predictions = self.model.predict(X_test)

        metrics = {
            "MAE": mean_absolute_error(
                y_test, predictions
            ),
            "RMSE": np.sqrt(
                mean_squared_error(y_test, predictions)
            ),
            "R2": r2_score(
                y_test, predictions
            )
        }

        joblib.dump(
            {
                "model": self.model,
                "features": self.features
            },
            MODEL_PATH
        )

        logging.info("Model training completed.")

        return metrics

    def load_model(self):
        """Load saved model."""

        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "Trained model not found."
            )

        saved = joblib.load(MODEL_PATH)

        self.model = saved["model"]
        self.features = saved["features"]

    def predict_next_nav(self, df):
        """Predict the next NAV from latest observations."""

        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "Train the model before prediction."
            )

        self.load_model()

        prepared = self.prepare_features(
            df.assign(
                date=pd.to_datetime(df["date"])
            ).assign(
                target=lambda x: x["nav"].shift(-1)
            )
        )

        if prepared.empty:
            raise ValueError(
                "Insufficient data for prediction."
            )

        latest = prepared[self.features].iloc[[-1]]

        prediction = self.model.predict(latest)[0]

        return {
            "predicted_nav": float(prediction),
            "model": "Random Forest Regressor"
        }


if __name__ == "__main__":

    sample = pd.DataFrame({
        "date": pd.date_range(
            "2024-01-01",
            periods=200,
            freq="B"
        ),
        "nav": np.linspace(100, 130, 200)
        + np.random.default_rng(42).normal(0, 1, 200)
    })

    engine = FundPredictionModel()

    metrics = engine.train(sample)

    print("Model Evaluation:")
    print(metrics)

