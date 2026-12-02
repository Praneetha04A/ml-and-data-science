// sipcode.js
// Systematic Investment Plan Analytics
// BS-VF-2026

import prisma from "./db.js";

const sipService = {

  // Create SIP record
  async createSIP(userId, data) {

    const {
      schemeCode,
      amount,
      transactionDate
    } = data;

    if (
      !schemeCode ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !transactionDate ||
      Number.isNaN(Date.parse(transactionDate))
    ) {
      throw new Error("Invalid SIP details.");
    }

    const scheme = await prisma.scheme.findUnique({
      where: { schemeCode }
    });

    if (!scheme) {
      throw new Error("Scheme not found.");
    }

    return prisma.sIPRecord.create({
      data: {
        userId: Number(userId),
        schemeCode,
        amount: Number(amount),
        transactionDate: new Date(transactionDate)
      }
    });
  },

  // Get SIP records for a user
  async getUserSIPs(userId) {

    return prisma.sIPRecord.findMany({
      where: {
        userId: Number(userId)
      },
      orderBy: {
        transactionDate: "desc"
      }
    });
  },

  // Calculate SIP investment summary
  async getSIPSummary(userId) {

    const records = await prisma.sIPRecord.findMany({
      where: {
        userId: Number(userId)
      }
    });

    const totalInvested = records.reduce(
      (sum, record) => sum + record.amount,
      0
    );

    const averageInstallment =
      records.length > 0
        ? totalInvested / records.length
        : 0;

    return {
      totalTransactions: records.length,
      totalInvested,
      averageInstallment
    };
  },

  // Calculate SIP continuity
  async getSIPContinuity(userId) {

    const records = await prisma.sIPRecord.findMany({
      where: {
        userId: Number(userId)
      },
      orderBy: {
        transactionDate: "asc"
      }
    });

    if (records.length < 2) {
      return {
        totalTransactions: records.length,
        averageGapDays: null,
        continuity: "Insufficient Data",
        atRisk: false
      };
    }

    const gaps = [];

    for (let i = 1; i < records.length; i++) {

      const difference =
        records[i].transactionDate -
        records[i - 1].transactionDate;

      const days = difference /
        (1000 * 60 * 60 * 24);

      gaps.push(days);
    }

    const averageGap =
      gaps.reduce((sum, value) => sum + value, 0)
      / gaps.length;

    return {
      totalTransactions: records.length,
      averageGapDays: Number(averageGap.toFixed(2)),
      continuity:
        averageGap <= 35 ? "Consistent" : "Irregular",
      atRisk: averageGap > 35
    };
  },

  // Group investments by scheme
  async getSchemeWiseInvestment(userId) {

    const records = await prisma.sIPRecord.findMany({
      where: {
        userId: Number(userId)
      }
    });

    const summary = {};

    for (const record of records) {

      if (!summary[record.schemeCode]) {
        summary[record.schemeCode] = {
          schemeCode: record.schemeCode,
          transactionCount: 0,
          totalInvestment: 0
        };
      }

      summary[record.schemeCode].transactionCount++;

      summary[record.schemeCode].totalInvestment +=
        record.amount;
    }

    return Object.values(summary);
  }

};

export default sipService;
...

[Message clipped]  View entire message

