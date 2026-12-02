// addresses.js
// Village-level Address Data Service
// BS-VF-2026

import prisma from "./db.js";

const addressService = {
  // Get all states
  async getStates() {
    return await prisma.state.findMany({
      orderBy: { name: "asc" }
    });
  },

  // Get districts belonging to a state
  async getDistricts(stateId) {
    return await prisma.district.findMany({
      where: { stateId: Number(stateId) },
      orderBy: { name: "asc" }
    });
  },

  // Get sub-districts belonging to a district
  async getSubDistricts(districtId) {
    return await prisma.subDistrict.findMany({
      where: { districtId: Number(districtId) },
      orderBy: { name: "asc" }
    });
  },

  // Get villages belonging to a sub-district
  async getVillages(subDistrictId) {
    return await prisma.village.findMany({
      where: {
        subDistrictId: Number(subDistrictId)
      },
      orderBy: { name: "asc" }
    });
  },

  // Search villages by name
  async searchVillages(searchTerm) {
    if (!searchTerm || searchTerm.trim().length < 2) {
      return [];
    }

    return await prisma.village.findMany({
      where: {
        name: {
          contains: searchTerm.trim(),
          mode: "insensitive"
        }
      },
      include: {
        subDistrict: {
          include: {
            district: {
              include: {
                state: true
              }
            }
          }
        }
      },
      take: 20,
      orderBy: { name: "asc" }
    });
  },

  // Get complete address hierarchy
  async getVillageDetails(villageId) {
    return await prisma.village.findUnique({
      where: { id: Number(villageId) },
      include: {
        subDistrict: {
          include: {
            district: {
              include: {
                state: true
              }
            }
          }
        }
      }
    });
  }
};

export default addressService;

