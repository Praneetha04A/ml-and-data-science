"""
BS-VF-2026
Mutual Fund Data Processing Module

Handles:
- Fund information
- Fund categorization
- Fund filtering
- Fund ranking
- Risk classification
"""

import pandas as pd
import numpy as np


class FundAnalytics:

    def __init__(self, data):
        self.data = pd.DataFrame(data).copy()

        required_columns = [
            "fund_name",
            "category",
            "nav"
        ]

        missing = [
            col for col in required_columns
            if col not in self.data.columns
        ]

        if missing:
            raise ValueError(
                f"Missing required columns: {missing}"
            )

    def clean_data(self):

        self.data["fund_name"] = (
            self.data["fund_name"]
            .astype("string")
            .str.strip()
        )

        self.data["nav"] = pd.to_numeric(
            self.data["nav"],
            errors="coerce"
        )

        self.data = self.data.dropna(
            subset=["fund_name", "nav"]
        )

        self.data = self.data[
            self.data["nav"] > 0
        ]

        return self.data

    def filter_by_category(self, category):

        return self.data[
            self.data["category"].str.lower()
            == category.lower()
        ]

    def classify_risk(self, beta):

        if pd.isna(beta):
            return "Unclassified"

        if beta < 0.7:
            return "Low"

        if beta < 1.2:
            return "Moderate"

        return "High"

    def calculate_fund_score(self):

        required = [
            "sharpe_ratio",
            "sortino_ratio",
            "expense_ratio"
        ]

        if not all(
            col in self.data.columns
            for col in required
        ):
            raise ValueError(
                "Performance columns are required."
            )

        sharpe = self.data["sharpe_ratio"].rank(
            pct=True
        )

        sortino = self.data["sortino_ratio"].rank(
            pct=True
        )

        expense = (
            -self.data["expense_ratio"]
        ).rank(pct=True)

        self.data["fund_score"] = (
            0.40 * sharpe
            + 0.35 * sortino
            + 0.25 * expense
        ) * 100

        return self.data

    def get_top_funds(self, count=10):

        if "fund_score" not in self.data.columns:
            self.calculate_fund_score()

        return self.data.nlargest(
            count,
            "fund_score"
        )

    def get_summary(self):

        return {
            "total_funds": len(self.data),
            "categories": self.data[
                "category"
            ].nunique(),
            "average_nav": self.data[
                "nav"
            ].mean()
        }


if __name__ == "__main__":

    sample = pd.DataFrame({
        "fund_name": ["Fund A", "Fund B", "Fund C"],
        "category": ["Equity", "Debt", "Equity"],
        "nav": [120, 105, 140],
        "sharpe_ratio": [1.2, 0.8, 1.5],
        "sortino_ratio": [1.4, 0.9, 1.7],
        "expense_ratio": [0.5, 0.3, 0.6]
    })

    analytics = FundAnalytics(sample)

    analytics.clean_data()
    analytics.calculate_fund_score()

    print("Fund Summary:")
    print(analytics.get_summary())

    print("\nTop Performing Funds:")
    print(analytics.get_top_funds(3))

