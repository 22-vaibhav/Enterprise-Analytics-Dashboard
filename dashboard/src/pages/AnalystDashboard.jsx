import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  TextField,
  Box,
  Paper,
  Chip,
  Stack,
} from "@mui/material";

import {
  Analytics,
  Logout,
  History,
  TrendingUp,
  Download,
  FilterList,
  Clear,
} from "@mui/icons-material";

import { LineChart, BarChart } from "@mui/x-charts";

const AnalystDashboard = () => {
  const { logout, token } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dailySales, setDailySales] = useState([]);
  const [categorySales, setCategorySales] = useState([]);
  const [emailFilter, setEmailFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const didFetchRef = useRef(false);

  const fetchAnalytics = async (email = "", from = "", to = "") => {
    try {
      setLoading(true);

      const params = {};

      if (email) params.email = email;
      if (from) params.from = from;
      if (to) params.to = to;

      const res = await api.get("/orders/analytics/summary", { params });
      setTotalRevenue(res.data.totalRevenue);
      setDailySales(res.data.dailySales);
      setCategorySales(res.data.categorySales);
    } catch (err) {
      alert("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = async () => {
    try {
      const res = await api.get("/orders/export/csv", {
        responseType: "blob",
        headers: {
          Accept: "text/csv",
        },
      });

      const blob = new Blob([res.data], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "orders.csv");

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("CSV download failed");
      console.error(err);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    if (didFetchRef.current) return;
    didFetchRef.current = true;
    fetchAnalytics();
  }, [token, navigate]);

  if (loading) {
    return <Loading text="Loading analytics data..." />;
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f7fa" }}>
      {/* Modern Navbar */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <Analytics sx={{ mr: 2, fontSize: 28 }} />
          <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Analytics Dashboard
          </Typography>
          <Button
            color="inherit"
            onClick={() => navigate("/analyst/logs")}
            startIcon={<History />}
            sx={{
              textTransform: "none",
              fontSize: "1rem",
              px: 3,
              mr: 2,
              borderRadius: 2,
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.1)",
              },
            }}
          >
            Audit Logs
          </Button>
          <Button
            color="inherit"
            onClick={logout}
            startIcon={<Logout />}
            sx={{
              textTransform: "none",
              fontSize: "1rem",
              px: 3,
              borderRadius: 2,
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.1)",
              },
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Filters Section */}
        <Card
          elevation={0}
          sx={{
            mb: 4,
            borderRadius: 3,
            border: "1px solid #e0e6ed",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <FilterList sx={{ mr: 1.5, color: "#667eea" }} />
              <Typography variant="h6" fontWeight="600">
                Filters
              </Typography>
            </Box>

            {/* Filters in one row */}
            <Grid container spacing={2}>
              {/* Email Filter */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  User Email Filter
                </Typography>
                <TextField
                  label="Filter by User Email"
                  fullWidth
                  value={emailFilter}
                  onChange={(e) => setEmailFilter(e.target.value)}
                  placeholder="Enter user email (optional)"
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              {/* Date Range Filter */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Date Range Filter
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="From Date"
                      type="date"
                      fullWidth
                      size="small"
                      InputLabelProps={{ shrink: true }}
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                        },
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="To Date"
                      type="date"
                      fullWidth
                      size="small"
                      InputLabelProps={{ shrink: true }}
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                        },
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Action Buttons */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    startIcon={<Clear />}
                    onClick={() => {
                      setEmailFilter("");
                      setFromDate("");
                      setToDate("");
                      fetchAnalytics("");
                    }}
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                      borderColor: "#667eea",
                      color: "#667eea",
                      px: 3,
                    }}
                  >
                    Clear All Filters
                  </Button>
                  <Button
                    variant="contained"
                    disabled={loading}
                    onClick={() => fetchAnalytics(emailFilter, fromDate, toDate)}
                    sx={{
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      textTransform: "none",
                      borderRadius: 2,
                      fontWeight: 600,
                      px: 4,
                    }}
                  >
                    Apply Filters
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Empty State */}
        {dailySales.length === 0 && categorySales.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 8,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #e0e6ed",
            }}
          >
            <Analytics sx={{ fontSize: 80, color: "#cbd5e1", mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No analytics data available yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Data will appear here once orders are placed
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {/* Metric Cards */}
            <Grid item xs={12} md={4}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e0e6ed",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <TrendingUp sx={{ fontSize: 32, mr: 1.5 }} />
                    <Typography variant="h6" fontWeight="600">
                      Total Revenue
                    </Typography>
                  </Box>
                  <Typography variant="h3" fontWeight="700">
                    ₹ {totalRevenue.toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* CSV Export Card */}
            <Grid item xs={12} md={4}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e0e6ed",
                  height: "100%",
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <Download sx={{ fontSize: 32, color: "#667eea", mr: 1.5 }} />
                    <Typography variant="h6" fontWeight="600">
                      Export Data
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<Download />}
                    sx={{
                      mt: 2,
                      py: 1.5,
                      borderRadius: 2,
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      textTransform: "none",
                      fontWeight: 600,
                    }}
                    onClick={downloadCSV}
                  >
                    Download Orders CSV
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Info Card */}
            <Grid item xs={12} md={4}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e0e6ed",
                  height: "100%",
                  bgcolor: "#f8f9fb",
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="600" gutterBottom>
                    Quick Insights
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Revenue trends and category performance analysis
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip
                      label={`${dailySales.length} Days`}
                      size="small"
                      sx={{ bgcolor: "#e8eaf6", color: "#667eea" }}
                    />
                    <Chip
                      label={`${categorySales.length} Categories`}
                      size="small"
                      sx={{ bgcolor: "#e8eaf6", color: "#667eea" }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Daily Sales Chart */}
            <Grid item xs={12}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e0e6ed",
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="600" gutterBottom>
                    Daily Sales Trend
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Revenue performance over time
                  </Typography>

                  <LineChart
                    xAxis={[
                      {
                        data: dailySales.map((d) => d._id),
                        scaleType: "point",
                      },
                    ]}
                    series={[
                      {
                        data: dailySales.map((d) => d.dailyRevenue),
                        label: "Revenue (₹)",
                        color: "#667eea",
                      },
                    ]}
                    height={350}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Category Sales Chart */}
            <Grid item xs={12}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e0e6ed",
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="600" gutterBottom>
                    Category-wise Revenue
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Performance breakdown by product category
                  </Typography>

                  <BarChart
                    xAxis={[
                      {
                        data: categorySales.map((c) => c._id),
                        scaleType: "band",
                      },
                    ]}
                    series={[
                      {
                        data: categorySales.map((c) => c.total),
                        label: "Revenue (₹)",
                        color: "#764ba2",
                      },
                    ]}
                    height={350}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default AnalystDashboard;