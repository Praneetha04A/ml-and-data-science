// performance.js
// Mutual Fund Performance Analytics
// BS-VF-2026

import prisma from "./db.js";

const TRADING_DAYS = 252;
const RISK_FREE_RATE = 0.065;

const calculateReturns = (navData) => {

  const sorted = [...navData].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  return sorted.slice(1).map((item, index) => ({
    date: item.date,
    value: Number(item.nav) /
      Number(sorted[index].nav) - 1
  }));
};

const mean = (values) => {
  return values.reduce((sum, value) => sum + value, 0)
    / values.length;
};

const standardDeviation = (values) => {

  if (values.length < 2) return null;

  const average = mean(values);

  const variance = values.reduce(
    (sum, value) => sum + (value - average) ** 2,
    0
  ) / (values.length - 1);

  return Math.sqrt(variance);
};

const calculateSharpe = (returns) => {

  if (returns.length < 2) return null;

  const dailyRiskFree =
    Math.pow(1 + RISK_FREE_RATE, 1 / TRADING_DAYS) - 1;

  const volatility = standardDeviation(returns);

  if (!volatility) return null;

  return (
    (mean(returns) - dailyRiskFree)
    / volatility
  ) * Math.sqrt(TRADING_DAYS);
};

const calculateCAGR = (navData) => {

  if (navData.length < 2) return null;

  const first = navData[0];
  const last = navData[navData.length - 1];

  const years = (
    new Date(last.date) - new Date(first.date)
  ) / (365.25 * 24 * 60 * 60 * 1000);

  if (years <= 0) return null;

  return (
    Math.pow(
      Number(last.nav) / Number(first.nav),
      1 / years
    ) - 1
  );
};

const calculateDrawdown = (navData) => {

  let peak = -Infinity;
  let maximumDrawdown = 0;

  for (const item of navData) {

    const nav = Number(item.nav);

    peak = Math.max(peak, nav);

    const drawdown = nav / peak - 1;

    maximumDrawdown = Math.min(
      maximumDrawdown,
      drawdown
    );
  }

  return maximumDrawdown;
};

const performanceService = {

  async getFundPerformance(fundId) {

    const fund = await prisma.fund.findUnique({
      where: {
        id: Number(fundId)
      }
    });

    if (!fund) {
      throw new Error("Fund not found.");
    }

    const navData = await prisma.fundNAV.findMany({
      where: {
        fundId: Number(fundId)
      },
      orderBy: {
        date: "asc"
      }
    });

    if (navData.length < 2) {
      throw new Error(
        "Insufficient NAV history for analysis."
      );
    }

    const returns = calculateReturns(navData);

    return {
      fundId: fund.id,
      fundName: fund.fundName,
      observationCount: navData.length,
      CAGR: calculateCAGR(navData),
      SharpeRatio: calculateSharpe(
        returns.map(item => item.value)
      ),
      MaximumDrawdown: calculateDrawdown(navData),
      DailyReturns: returns
    };
  }

};

export {
  calculateReturns,
  calculateSharpe,
  calculateCAGR,
  calculateDrawdown
};

export default performanceService;

