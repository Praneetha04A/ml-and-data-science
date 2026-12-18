// api.js
// API Configuration and Response Utilities
// BS-VF-2026

export const API_VERSION = "v1";

export const API_PREFIX = `/api/${API_VERSION}`;

export const API_ENDPOINTS = {
  AUTH: `${API_PREFIX}/auth`,
  FUNDS: `${API_PREFIX}/funds`,
  SCHEMES: `${API_PREFIX}/schemes`,
  PERFORMANCE: `${API_PREFIX}/performance`,
  ANALYTICS: `${API_PREFIX}/analytics`,
  PREDICTIONS: `${API_PREFIX}/predictions`,
  SIP: `${API_PREFIX}/sip`,
  ADDRESSES: `${API_PREFIX}/addresses`
};

export const successResponse = (
  res,
  message,
  data = null,
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

export const errorResponse = (
  res,
  message,
  statusCode = 500
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    timestamp: new Date().toISOString()
  });
};

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

