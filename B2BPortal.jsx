const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

// Demo API key. Replace with secure authentication
// before using this portal in production.
const API_KEY = process.env.API_KEY || "B2B-DEMO-2026";

const funds = [
  {
    id: 1,
    name: "HDFC Flexi Cap Fund",
    category: "Equity",
    nav: 185.42,
    cagr: 18.5,
    sharpe: 1.42,
    alpha: 3.2,
    beta: 0.91
  },
  {
    id: 2,
    name: "SBI Bluechip Fund",
    category: "Large Cap",
    nav: 92.65,
    cagr: 15.8,
    sharpe: 1.25,
    alpha: 2.4,
    beta: 0.88
  },
  {
    id: 3,
    name: "ICICI Prudential Technology Fund",
    category: "Sectoral",
    nav: 145.20,
    cagr: 21.3,
    sharpe: 1.51,
    alpha: 4.1,
    beta: 1.12
  }
];

// API key authentication middleware
function authenticate(req, res, next) {
  const key = req.headers["x-api-key"];

  if (key !== API_KEY) {
    return res.status(401).json({
      success: false,
      message: "Invalid API key"
    });
  }

  next();
}

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Financial Intelligence API is running"
  });
});

// B2B authentication
app.post("/api/v1/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (
    email === "client@demo.com" &&
    password === "demo123"
  ) {
    return res.json({
      success: true,
      client: "Demo Business Client",
      apiKey: API_KEY,
      message: "Login successful"
    });
  }

  res.status(401).json({
    success: false,
    message: "Invalid email or password"
  });
});

// Get mutual funds
app.get("/api/v1/funds", authenticate, (req, res) => {
  res.json({
    success: true,
    total: funds.length,
    data: funds
  });
});

// Fund performance
app.get("/api/v1/performance", authenticate, (req, res) => {
  const performance = funds.map(fund => ({
    name: fund.name,
    cagr: fund.cagr,
    nav: fund.nav
  }));

  res.json({
    success: true,
    data: performance
  });
});

// Risk analytics
app.get("/api/v1/risk-metrics", authenticate, (req, res) => {
  res.json({
    success: true,
    data: funds.map(fund => ({
      name: fund.name,
      sharpe: fund.sharpe,
      alpha: fund.alpha,
      beta: fund.beta
    }))
  });
});

// Business analytics dashboard
app.get("/api/v1/analytics", authenticate, (req, res) => {
  const averageCAGR =
    funds.reduce((sum, fund) => sum + fund.cagr, 0) / funds.length;

  res.json({
    success: true,
    data: {
      totalFunds: funds.length,
      averageCAGR: Number(averageCAGR.toFixed(2)),
      averageSharpe: Number(
        (funds.reduce((sum, fund) => sum + fund.sharpe, 0) /
          funds.length).toFixed(2)
      ),
      sectors: [...new Set(funds.map(fund => fund.category))]
    }
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

