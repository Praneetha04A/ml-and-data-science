BS-VF-2026
Financial Performance and Risk Analytics

Calculates:
1. Daily returns
2. CAGR
3. Sharpe ratio
4. Sortino ratio
5. Alpha and Beta
6. Maximum drawdown
7. Value at Risk
8. Conditional Value at Risk
9. Rolling Sharpe ratio
"""

import numpy as np
import pandas as pd

RISK_FREE_RATE = 0.065
TRADING_DAYS = 252


def calculate_daily_returns(nav):
    """Calculate percentage daily NAV returns."""

    nav = pd.Series(nav).dropna().astype(float)

    if (nav <= 0).any():
        raise ValueError("NAV values must be positive.")

    return nav.pct_change().dropna()


def calculate_cagr(nav):
    """Calculate Compound Annual Growth Rate."""

    nav = pd.Series(nav).dropna().astype(float)

    if len(nav) < 2 or (nav <= 0).any():
        return np.nan

    years = (
        (nav.index[-1] - nav.index[0]).days / 365.25
        if isinstance(nav.index, pd.DatetimeIndex)
        else (len(nav) - 1) / TRADING_DAYS
    )

    if years <= 0:
        return np.nan

    return (nav.iloc[-1] / nav.iloc[0]) ** (1 / years) - 1


def calculate_sharpe_ratio(returns):
    """Calculate annualized Sharpe ratio."""

    returns = pd.Series(returns).dropna()

    if len(returns) < 2:
        return np.nan

    daily_rf = (1 + RISK_FREE_RATE) ** (1 / TRADING_DAYS) - 1

    excess_returns = returns - daily_rf

    volatility = returns.std(ddof=1)

    if volatility == 0:
        return np.nan

    return (
        excess_returns.mean()
        / volatility
        * np.sqrt(TRADING_DAYS)
    )


def calculate_sortino_ratio(returns):
    """Calculate annualized Sortino ratio."""

    returns = pd.Series(returns).dropna()

    if len(returns) < 2:
        return np.nan

    daily_rf = (1 + RISK_FREE_RATE) ** (1 / TRADING_DAYS) - 1

    excess_returns = returns - daily_rf

    downside_returns = np.minimum(
        returns - daily_rf,
        0
    )

    downside_deviation = np.sqrt(
        np.mean(downside_returns ** 2)
    )

    if downside_deviation == 0:
        return np.nan

    return (
        excess_returns.mean()
        / downside_deviation
        * np.sqrt(TRADING_DAYS)
    )


def calculate_alpha_beta(fund_returns, benchmark_returns):
    """Calculate annualized Jensen alpha and beta."""

    data = pd.concat(
        [
            pd.Series(fund_returns, name="fund"),
            pd.Series(benchmark_returns, name="benchmark")
        ],
        axis=1
    ).dropna()

    if len(data) < 2:
        return {"alpha": np.nan, "beta": np.nan}

    x = data["benchmark"].to_numpy()
    y = data["fund"].to_numpy()

    benchmark_variance = np.var(x, ddof=1)

    if benchmark_variance == 0:
        return {"alpha": np.nan, "beta": np.nan}

    beta = np.cov(y, x, ddof=1)[0, 1] / benchmark_variance

    daily_rf = (1 + RISK_FREE_RATE) ** (1 / TRADING_DAYS) - 1

    alpha_daily = (
        y.mean() - daily_rf
        - beta * (x.mean() - daily_rf)
    )

    alpha_annual = alpha_daily * TRADING_DAYS

    return {
        "alpha": alpha_annual,
        "beta": beta
    }


def calculate_max_drawdown(nav):
    """Calculate maximum drawdown."""

    nav = pd.Series(nav).dropna().astype(float)

    if nav.empty or (nav <= 0).any():
        return np.nan

    running_max = nav.cummax()

    drawdown = nav / running_max - 1

    return drawdown.min()


def calculate_var(returns, confidence=0.95):
    """Calculate historical Value at Risk."""

    returns = pd.Series(returns).dropna()

    if returns.empty or not 0 < confidence < 1:
        return np.nan

    return -returns.quantile(1 - confidence)


def calculate_cvar(returns, confidence=0.95):
    """Calculate historical Conditional Value at Risk."""

    returns = pd.Series(returns).dropna()

    if returns.empty or not 0 < confidence < 1:
        return np.nan

    threshold = returns.quantile(1 - confidence)

    return -returns[returns <= threshold].mean()


def calculate_rolling_sharpe(returns, window=90):
    """Calculate rolling annualized Sharpe ratio."""

    returns = pd.Series(returns).dropna()

    daily_rf = (1 + RISK_FREE_RATE) ** (1 / TRADING_DAYS) - 1

    excess = returns - daily_rf

    rolling_mean = excess.rolling(window).mean()
    rolling_std = returns.rolling(window).std()

    return (
        rolling_mean / rolling_std
    ) * np.sqrt(TRADING_DAYS)


def generate_performance_report(nav, benchmark_returns=None):
    """Generate a consolidated financial metrics report."""

    returns = calculate_daily_returns(nav)

    alpha_beta = {
        "alpha": np.nan,
        "beta": np.nan
    }

    if benchmark_returns is not None:
        alpha_beta = calculate_alpha_beta(
            returns,
            benchmark_returns
        )

    return {
        "CAGR": calculate_cagr(nav),
        "Sharpe_Ratio": calculate_sharpe_ratio(returns),
        "Sortino_Ratio": calculate_sortino_ratio(returns),
        "Alpha": alpha_beta["alpha"],
        "Beta": alpha_beta["beta"],
        "Maximum_Drawdown": calculate_max_drawdown(nav),
        "VaR_95": calculate_var(returns),
        "CVaR_95": calculate_cvar(returns)
    }


if __name__ == "__main__":

    sample_nav = pd.Series(
        [100, 102, 101, 105, 108, 106, 112],
        index=pd.date_range(
            "2025-01-01",
            periods=7,
            freq="B"
        )
    )

    report = generate_performance_report(sample_nav)

    for metric, value in report.items():
        print(f"{metric}: {value}")

