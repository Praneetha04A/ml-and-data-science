// server.js
// Main Express API Server
// BS-VF-2026

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import {
  API_ENDPOINTS,
  successResponse,
  asyncHandler
} from "./api.js";

import {
  registerUser,
  loginUser,
  authenticate,
  authorize
} from "./Auth.js";

import fundService from "./funds.js";
import schemeService from "./schemes.js";
import addressService from "./addresses.js";
import performanceService from "./performance.js";

import {
  generalLimiter,
  authLimiter,
  analyticsLimiter,
  predictionLimiter
} from "./rateLimit.js";

import prisma from "./db.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ]
}));

app.use(express.json({ limit: "1mb" }));

app.use(morgan("combined"));

app.use(generalLimiter);


// ======================================
// HEALTH CHECK
// ======================================

app.get("/health", (req, res) => {
  successResponse(res, "API is running", {
    service: "BS-VF-2026 Financial Intelligence",
    status: "healthy"
  });
});


// ======================================
// AUTHENTICATION
// ======================================

app.post(
  `${API_ENDPOINTS.AUTH}/register`,
  authLimiter,
  asyncHandler(async (req, res) => {

    const user = await registerUser(req.body);

    successResponse(
      res,
      "Registration successful",
      user,
      201
    );

  })
);

app.post(
  `${API_ENDPOINTS.AUTH}/login`,
  authLimiter,
  asyncHandler(async (req, res) => {

    const result = await loginUser(req.body);

    successResponse(
      res,
      "Login successful",
      result
    );

  })
);


// ======================================
// FUND MANAGEMENT
// ======================================

app.get(
  API_ENDPOINTS.FUNDS,
  asyncHandler(async (req, res) => {

    const result = await fundService.getAllFunds(
      req.query
    );

    successResponse(
      res,
      "Funds retrieved successfully",
      result
    );

  })
);

app.get(
  `${API_ENDPOINTS.FUNDS}/:id`,
  asyncHandler(async (req, res) => {

    const fund = await fundService.getFundById(
      req.params.id
    );

    if (!fund) {
      return res.status(404).json({
        success: false,
        message: "Fund not found."
      });
    }

    successResponse(
      res,
      "Fund details retrieved",
      fund
    );

  })
);

app.post(
  API_ENDPOINTS.FUNDS,
  authenticate,
  authorize("ADMIN", "ANALYST"),
  asyncHandler(async (req, res) => {

    const fund = await fundService.createFund(
      req.body
    );

    successResponse(
      res,
      "Fund created successfully",
      fund,
      201
    );

  })
);


// ======================================
// SCHEME MANAGEMENT
// ======================================

app.get(
  API_ENDPOINTS.SCHEMES,
  asyncHandler(async (req, res) => {

    const schemes = await schemeService.getAllSchemes(
      req.query
    );

    successResponse(
      res,
      "Schemes retrieved successfully",
      schemes
    );

  })
);

app.get(
  `${API_ENDPOINTS.SCHEMES}/:code`,
  asyncHandler(async (req, res) => {

    const scheme = await schemeService.getSchemeByCode(
      req.params.code
    );

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found."
      });
    }

    successResponse(
      res,
      "Scheme retrieved successfully",
      scheme
    );

  })
);

app.post(
  API_ENDPOINTS.SCHEMES,
  authenticate,
  authorize("ADMIN", "ANALYST"),
  asyncHandler(async (req, res) => {

    const scheme = await schemeService.createScheme(
      req.body
    );

    successResponse(
      res,
      "Scheme created successfully",
      scheme,
      201
    );

  })
);


// ======================================
// PERFORMANCE ANALYTICS
// ======================================

app.get(
  `${API_ENDPOINTS.PERFORMANCE}/:fundId`,
  analyticsLimiter,
  asyncHandler(async (req, res) => {

    const report =
      await performanceService.getFundPerformance(
        req.params.fundId
      );

    successResponse(
      res,
      "Performance report generated",
      report
    );

  })
);


// ======================================
// SIP MANAGEMENT
// ======================================

app.post(
  API_ENDPOINTS.SIP,
  authenticate,
  asyncHandler(async (req, res) => {

    const {
      schemeCode,
      amount,
      transactionDate
    } = req.body;

    if (
      !schemeCode ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !transactionDate ||
      Number.isNaN(Date.parse(transactionDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid scheme, amount and date are required."
      });
    }

    const scheme = await prisma.scheme.findUnique({
      where: { schemeCode }
    });

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found."
      });
    }

    const record = await prisma.sIPRecord.create({
      data: {
        userId: req.user.id,
        schemeCode,
        amount: Number(amount),
        transactionDate: new Date(transactionDate)
      }
    });

    successResponse(
      res,
      "SIP record created",
      record,
      201
    );

  })
);


// ======================================
// ADDRESS API
// ======================================

app.get(
  `${API_ENDPOINTS.ADDRESSES}/states`,
  asyncHandler(async (req, res) => {

    const states = await addressService.getStates();

    successResponse(res, "States retrieved", states);

  })
);

app.get(
  `${API_ENDPOINTS.ADDRESSES}/districts/:stateId`,
  asyncHandler(async (req, res) => {

    const districts =
      await addressService.getDistricts(
        req.params.stateId
      );

    successResponse(
      res,
      "Districts retrieved",
      districts
    );

  })
);

app.get(
  `${API_ENDPOINTS.ADDRESSES}/subdistricts/:districtId`,
  asyncHandler(async (req, res) => {

    const subDistricts =
      await addressService.getSubDistricts(
        req.params.districtId
      );

    successResponse(
      res,
      "Sub-districts retrieved",
      subDistricts
    );

  })
);

app.get(
  `${API_ENDPOINTS.ADDRESSES}/villages/:subDistrictId`,
  asyncHandler(async (req, res) => {

    const villages =
      await addressService.getVillages(
        req.params.subDistrictId
      );

    successResponse(
      res,
      "Villages retrieved",
      villages
    );

  })
);

app.get(
  `${API_ENDPOINTS.ADDRESSES}/search`,
  asyncHandler(async (req, res) => {

    const villages =
      await addressService.searchVillages(
        req.query.q
      );

    successResponse(
      res,
      "Village search completed",
      villages
    );

  })
);


// ======================================
// MACHINE LEARNING PREDICTION
// ======================================

app.post(
  `${API_ENDPOINTS.PREDICTIONS}/:fundId`,
  authenticate,
  predictionLimiter,
  asyncHandler(async (req, res) => {

    return res.status(501).json({
      success: false,
      message:
        "ML prediction service requires the Python model service to be configured."
    });

  })
);


// ======================================
// ERROR HANDLING
// ======================================

app.use((req, res) => {

  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });

});

app.use((error, req, res, next) => {

  console.error(error);

  const statusCode =
    error.statusCode ||
    (error.code === "P2002" ? 409 :
      error.code === "P2025" ? 404 : 500);

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error."
        : error.message
  });

});

export default app;

