const express = require("express");
const router = express.Router();

const demoClient = {
  clientId: "BS-VF-2026",
  clientName: "Bluestock Village",
  clientType: "B2B",
  status: "Active",
  subscription: "Professional",
  apiAccess: true,
  services: [
    "Mutual Fund Analytics",
    "Financial Performance",
    "Risk Analytics",
    "ML Predictions",
    "Geographic Data API"
  ]
};

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Demo client details retrieved successfully",
    data: demoClient
  });
});

router.get("/services", (req, res) => {
  res.json({
    success: true,
    clientId: demoClient.clientId,
    services: demoClient.services
  });
});

module.exports = router;

