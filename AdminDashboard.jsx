import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function AdminDashboard() {
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    totalProfit: 0,
    transactionCount: 0
  });

  const [trends, setTrends] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatMoney = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [summaryRes, trendsRes, transactionsRes] =
        await Promise.all([
          fetch(`${API}/analytics/summary`),
          fetch(`${API}/analytics/trends`),
          fetch(`${API}/transactions`)
        ]);

      if (!summaryRes.ok || !trendsRes.ok || !transactionsRes.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const summaryData = await summaryRes.json();
      const trendsData = await trendsRes.json();
      const transactionsData = await transactionsRes.json();

      setSummary(summaryData);
      setTrends(trendsData);
      setTransactions(transactionsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function predictRevenue() {
    if (!trends.length) {
      setError("No historical revenue data available.");
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/predictions/revenue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          historicalRevenue: trends.map(item =>
            Number(item.revenue)
          )
        })
      });

      if (!response.ok) {
        throw new Error("Revenue prediction failed.");
      }

      const result = await response.json();
      setPrediction(result);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const maxRevenue = Math.max(
    1,
    ...trends.map(item => Number(item.revenue) || 0)
  );

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>FinInsight</h2>
        <p style={styles.subLogo}>ADMIN PANEL</p>

        <div style={styles.activeNav}>▦ Dashboard</div>
        <div style={styles.nav}>₹ Transactions</div>
        <div style={styles.nav}>▤ Financial Analytics</div>
        <div style={styles.nav}>✧ ML Predictions</div>
        <div style={styles.nav}>⚙ Settings</div>

        <div style={styles.sidebarBottom}>
          Financial Intelligence Platform
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.heading}>Admin Dashboard</h1>
            <p style={styles.muted}>
              Financial performance overview
            </p>
          </div>

          <button style={styles.refresh} onClick={loadDashboard}>
            ↻ Refresh Data
          </button>
        </header>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError("")}> × </button>
          </div>
        )}

        {loading ? (
          <p style={styles.muted}>Loading financial data...</p>
        ) : (
          <>
            <section style={styles.cards}>
              <MetricCard
                title="Total Revenue"
                value={formatMoney(summary.totalRevenue)}
                symbol="₹"
                color="#2563eb"
              />

              <MetricCard
                title="Total Expenses"
                value={formatMoney(summary.totalExpenses)}
                symbol="↗"
                color="#dc8b24"
              />

              <MetricCard
                title="Net Profit"
                value={formatMoney(summary.totalProfit)}
                symbol="◈"
                color="#16a36a"
              />

              <MetricCard
                title="Transactions"
                value={summary.transactionCount ?? 0}
                symbol="▤"
                color="#8b5cf6"
              />
            </section>

            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={styles.panelTitle}>
                    Revenue Performance
                  </h2>
                  <p style={styles.muted}>
                    Revenue across available periods
                  </p>
                </div>
              </div>

              {trends.length === 0 ? (
                <p style={styles.muted}>No trend data available.</p>
              ) : (
                <div style={styles.chart}>
                  {trends.map((item, index) => (
                    <div style={styles.barColumn} key={index}>
                      <span style={styles.barValue}>
                        {formatMoney(item.revenue)}
                      </span>

                      <div
                        style={{
                          ...styles.bar,
                          height: `${
                            Math.max(
                              4,
                              (Number(item.revenue) / maxRevenue) * 170
                            )
                          }px`
                        }}
                      />

                      <span style={styles.barLabel}>
                        {item.period}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section style={styles.bottomGrid}>
              <div style={styles.panel}>
                <h2 style={styles.panelTitle}>
                  Machine Learning Insights
                </h2>

                <p style={styles.muted}>
                  Analyze historical revenue to request a prediction.
                </p>

                <button
                  style={styles.predictButton}
                  onClick={predictRevenue}
                  disabled={!trends.length}
                >
                  Generate Revenue Prediction
                </button>

                {prediction && (
                  <div style={styles.prediction}>
                    <p style={styles.muted}>
                      Predicted Revenue
                    </p>

                    <h2>
                      {formatMoney(prediction.predictedRevenue)}
                    </h2>

                    <p style={styles.muted}>
                      Model: {prediction.model || "Not specified"}
                    </p>
                  </div>
                )}
              </div>

              <div style={styles.panel}>
                <h2 style={styles.panelTitle}>
                  Financial Overview
                </h2>

                <div style={styles.overviewRow}>
                  <span>Total Revenue</span>
                  <strong>{formatMoney(summary.totalRevenue)}</strong>
                </div>

                <div style={styles.overviewRow}>
                  <span>Total Expenses</span>
                  <strong>{formatMoney(summary.totalExpenses)}</strong>
                </div>

                <div style={styles.overviewRow}>
                  <span>Net Profit</span>
                  <strong style={{ color: "#16a36a" }}>
                    {formatMoney(summary.totalProfit)}
                  </strong>
                </div>
              </div>
            </section>

            <section style={styles.panel}>
              <h2 style={styles.panelTitle}>
                Recent Transactions
              </h2>

              <div style={{ overflowX: "auto" }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.slice(0, 10).map((item) => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td>{item.category}</td>
                        <td>{item.type}</td>
                        <td>{item.date}</td>
                        <td>{formatMoney(item.amount)}</td>
                      </tr>
                    ))}

                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          No transactions available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function MetricCard({ title, value, symbol, color }) {
  return (
    <div style={styles.metric}>
      <div style={{ ...styles.metricIcon, color }}>
        {symbol}
      </div>

      <p style={styles.muted}>{title}</p>
      <h2 style={styles.metricValue}>{value}</h2>
    </div>
  );
}

const styles = {
  app: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f6fb",
    color: "#172033",
    fontFamily: "Arial, sans-serif"
  },

  sidebar: {
    width: "230px",
    background: "#111827",
    color: "white",
    padding: "25px 16px",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0
  },

  logo: {
    margin: 0,
    fontSize: "25px",
    color: "#60a5fa"
  },

  subLogo: {
    color: "#9ca3af",
    fontSize: "11px",
    letterSpacing: "2px",
    marginBottom: "35px"
  },

  activeNav: {
    background: "#263d65",
    padding: "13px",
    borderRadius: "8px",
    marginBottom: "12px"
  },

  nav: {
    padding: "13px",
    color: "#cbd5e1",
    marginBottom: "8px"
  },

  sidebarBottom: {
    marginTop: "auto",
    fontSize: "12px",
    color: "#9ca3af"
  },

  main: {
    flex: 1,
    padding: "30px",
    minWidth: 0
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "30px"
  },

  heading: {
    fontSize: "27px",
    margin: 0
  },

  muted: {
    color: "#8993a5",
    fontSize: "13px"
  },

  refresh: {
    background: "#2563eb",
    color: "white",
    border: 0,
    padding: "12px 18px",
    borderRadius: "7px",
    cursor: "pointer"
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "22px"
  },

  metric: {
    background: "white",
    borderRadius: "12px",
    padding: "22px",
    boxShadow: "0 2px 10px #00000008"
  },

  metricIcon: {
    fontSize: "25px",
    fontWeight: "bold"
  },

  metricValue: {
    fontSize: "23px",
    margin: "10px 0"
  },

  panel: {
    background: "white",
    padding: "23px",
    borderRadius: "12px",
    marginBottom: "22px",
    boxShadow: "0 2px 10px #00000008",
    minWidth: 0
  },

  panelHeader: {
    marginBottom: "20px"
  },

  panelTitle: {
    fontSize: "18px",
    marginTop: 0
  },

  chart: {
    display: "flex",
    alignItems: "end",
    gap: "18px",
    minHeight: "240px",
    overflowX: "auto",
    padding: "15px 5px"
  },

  barColumn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "end",
    gap: "8px",
    minWidth: "65px",
    flex: 1
  },

  bar: {
    background: "linear-gradient(180deg, #60a5fa, #2563eb)",
    width: "38px",
    borderRadius: "6px 6px 0 0",
    minHeight: "4px"
  },

  barValue: {
    fontSize: "10px",
    color: "#64748b"
  },

  barLabel: {
    fontSize: "11px",
    color: "#64748b"
  },

  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px"
  },

  predictButton: {
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: "7px",
    padding: "12px 15px",
    cursor: "pointer",
    marginTop: "15px"
  },

  prediction: {
    marginTop: "20px",
    padding: "15px",
    background: "#eff6ff",
    borderRadius: "8px"
  },

  overviewRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "13px 0",
    borderBottom: "1px solid #edf0f5",
    fontSize: "13px"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "13px"
  },

  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "20px"
  }
};

