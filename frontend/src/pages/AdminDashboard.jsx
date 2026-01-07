import { useEffect, useState } from "react";
import API from "../services/api";
import { Line } from "react-chartjs-2";
import "chart.js/auto";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadAnalytics = async () => {
      try {
        const res = await API.get("/orders/analytics");
        if (isMounted) {
          setAnalytics(res.data);
        }
      } catch (error) {
        console.error(error);
        alert("Admin access only");
        localStorage.clear();
        window.location.href = "/";
      }
    };

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!analytics) {
    return <p style={{ padding: "2rem" }}>Loading analytics...</p>;
  }

  /**
   * ✅ SMART FALLBACK LOGIC
   * If weeklySales exists → show line graph by week
   * Else → show product sales trend
   */
  const lineChartData =
    analytics.weeklySales && analytics.weeklySales.length > 0
      ? {
          labels: analytics.weeklySales.map(w => `Week ${w._id}`),
          datasets: [
            {
              label: "Weekly Revenue (₹)",
              data: analytics.weeklySales.map(w => w.total),
              borderColor: "#4f8cff",
              backgroundColor: "rgba(79,140,255,0.15)",
              tension: 0.4,
              fill: true,
              pointRadius: 4,
            },
          ],
        }
      : {
          labels: analytics.productSales.map(p => p._id),
          datasets: [
            {
              label: "Sales by Product",
              data: analytics.productSales.map(p => p.count),
              borderColor: "#4f8cff",
              backgroundColor: "rgba(79,140,255,0.15)",
              tension: 0.4,
              fill: true,
              pointRadius: 4,
            },
          ],
        };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: "#e6e6eb",
          font: { size: 12 },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#9aa0aa" },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
      y: {
        ticks: { color: "#9aa0aa" },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
    },
  };

  return (
    <div className="container">
      <h2>📊 Admin Analytics Dashboard</h2>

      <div className="grid">
        <div className="card">
          <h3>Total Revenue</h3>
          <p>₹{analytics.totalRevenue}</p>
        </div>

        <div className="card">
          <h3>Most Sold Product</h3>
          <p>{analytics.mostSoldProduct?._id || "N/A"}</p>
        </div>

        <div className="card">
          <h3>Least Sold Product</h3>
          <p>{analytics.leastSoldProduct?._id || "N/A"}</p>
        </div>
      </div>

      <div className="card">
        <h3>📈 Sales Trend</h3>
        <Line data={lineChartData} options={chartOptions} />
      </div>
    </div>
  );
}
