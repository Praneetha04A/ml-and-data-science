// schemes.js
// Mutual Fund Scheme Management
// BS-VF-2026

import prisma from "./db.js";

const schemeService = {

  // Add a new scheme
  async createScheme(data) {

    const {
      schemeCode,
      schemeName,
      schemeType,
      fundId
    } = data;

    if (!schemeCode || !schemeName || !fundId) {
      throw new Error(
        "Scheme code, name and fund ID are required."
      );
    }

    return prisma.scheme.create({
      data: {
        schemeCode: String(schemeCode).trim(),
        schemeName: schemeName.trim(),
        schemeType,
        fundId: Number(fundId)
      }
    });
  },

  // Get all schemes
  async getAllSchemes({
    fundId,
    schemeType,
    search,
    page = 1,
    limit = 20
  } = {}) {

    const pageNumber = Math.max(1, Number(page));
    const pageSize = Math.min(
      100,
      Math.max(1, Number(limit))
    );

    const where = {};

    if (fundId) {
      where.fundId = Number(fundId);
    }

    if (schemeType) {
      where.schemeType = schemeType;
    }

    if (search) {
      where.schemeName = {
        contains: search,
        mode: "insensitive"
      };
    }

    const [schemes, total] = await Promise.all([
      prisma.scheme.findMany({
        where,
        include: {
          fund: true
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
          schemeName: "asc"
        }
      }),

      prisma.scheme.count({ where })
    ]);

    return {
      schemes,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  },

  // Get scheme using its code
  async getSchemeByCode(schemeCode) {

    return prisma.scheme.findUnique({
      where: {
        schemeCode: String(schemeCode)
      },
      include: {
        fund: true
      }
    });
  },

  // Update scheme
  async updateScheme(id, data) {

    const allowedFields = [
      "schemeName",
      "schemeType",
      "fundId"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] =
          field === "fundId"
            ? Number(data[field])
            : data[field];
      }
    }

    return prisma.scheme.update({
      where: {
        id: Number(id)
      },
      data: updateData
    });
  },

  // Delete scheme
  async deleteScheme(id) {

    return prisma.scheme.delete({
      where: {
        id: Number(id)
      }
    });
  }

};

export default schemeService;

