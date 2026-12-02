"""
BS-VF-2026
Financial Intelligence Analytics Platform

Data Cleaning and Preprocessing Module

Functions:
1. Load raw mutual fund data
2. Remove duplicates
3. Handle missing values
4. Convert data types
5. Validate NAV values
6. Generate cleaned datasets
"""

import os
import logging
import pandas as pd
import numpy as np

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

RAW_DIR = "data/raw"
PROCESSED_DIR = "data/processed"

os.makedirs(PROCESSED_DIR, exist_ok=True)


def load_data(file_path):
    """Load CSV or Excel financial datasets."""

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    extension = os.path.splitext(file_path)[1].lower()

    if extension == ".csv":
        return pd.read_csv(file_path)

    if extension in [".xlsx", ".xls"]:
        return pd.read_excel(file_path)

    raise ValueError("Unsupported file format.")


def clean_column_names(df):
    """Standardize column names."""

    df.columns = (
        df.columns
        .str.strip()
        .str.lower()
        .str.replace(" ", "_")
        .str.replace(r"[^a-z0-9_]", "", regex=True)
    )

    return df


def remove_duplicates(df):
    """Remove duplicate records."""

    before = len(df)
    df = df.drop_duplicates()
    logging.info("Removed %s duplicate records.", before - len(df))

    return df


def clean_nav_data(df):
    """Clean mutual fund NAV data."""

    df = clean_column_names(df)

    required = {"date", "nav"}

    if not required.issubset(df.columns):
        raise ValueError("Dataset must contain date and nav columns.")

    df["date"] = pd.to_datetime(
        df["date"],
        errors="coerce",
        dayfirst=True
    )

    df["nav"] = pd.to_numeric(
        df["nav"],
        errors="coerce"
    )

    df = df.dropna(subset=["date", "nav"])

    df = df[df["nav"] > 0]

    df = remove_duplicates(df)

    df = df.sort_values("date")

    df = df.drop_duplicates(
        subset=["date"],
        keep="last"
    )

    return df.reset_index(drop=True)


def clean_fund_data(df):
    """Clean mutual fund scheme information."""

    df = clean_column_names(df)
    df = remove_duplicates(df)

    if "scheme_name" in df.columns:
        df["scheme_name"] = (
            df["scheme_name"]
            .astype("string")
            .str.strip()
        )

    if "expense_ratio" in df.columns:
        df["expense_ratio"] = pd.to_numeric(
            df["expense_ratio"],
            errors="coerce"
        )

    return df


def generate_returns(df):
    """Calculate daily NAV returns."""

    df = df.copy()

    df["daily_return"] = df["nav"].pct_change()

    return df


def save_cleaned_data(df, filename):
    """Save cleaned data as CSV."""

    output_path = os.path.join(
        PROCESSED_DIR,
        filename
    )

    df.to_csv(output_path, index=False)

    logging.info("Saved cleaned dataset: %s", output_path)

    return output_path


def run_pipeline(input_file):
    """Execute the complete cleaning pipeline."""

    logging.info("Starting data cleaning pipeline.")

    df = load_data(input_file)

    df = clean_nav_data(df)

    df = generate_returns(df)

    save_cleaned_data(
        df,
        "cleaned_fund_data.csv"
    )

    logging.info("Data cleaning completed successfully.")

    return df


if __name__ == "__main__":

    input_file = os.path.join(
        RAW_DIR,
        "fund_data.csv"
    )

    try:
        cleaned_data = run_pipeline(input_file)

        print(cleaned_data.head())

    except Exception as error:
        logging.error("Pipeline failed: %s", error)
        raise

