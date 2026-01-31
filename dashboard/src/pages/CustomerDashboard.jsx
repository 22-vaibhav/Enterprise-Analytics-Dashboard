import { useEffect, useState } from "react";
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
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Chip,
  Paper,
  TableContainer,
} from "@mui/material";
import { ShoppingCart, Logout, Receipt } from "@mui/icons-material";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";

const CustomerDashboard = () => {
  const { logout } = useAuth();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch customer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders");
      setOrders(res.data);
    } catch (err) {
      alert("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Place order
  const placeOrder = async () => {
    if (!amount || !category) {
      alert("All fields required");
      return;
    }

    await api.post("/orders", {
      amount,
      category,
    });

    setAmount("");
    setCategory("");
    fetchOrders();
  };

  if (loading) {
    return <Loading />;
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
          <ShoppingCart sx={{ mr: 2, fontSize: 28 }} />
          <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Customer Portal
          </Typography>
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
        <Grid container spacing={4}>
          {/* Place Order Card */}
          <Grid item xs={12} lg={4}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: "1px solid #e0e6ed",
                height: "100%",
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                  <ShoppingCart
                    sx={{
                      fontSize: 32,
                      color: "#667eea",
                      mr: 2,
                    }}
                  />
                  <Typography variant="h5" fontWeight="600">
                    Place New Order
                  </Typography>
                </Box>

                <TextField
                  label="Order Amount"
                  type="number"
                  fullWidth
                  margin="normal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />

                <TextField
                  select
                  label="Product Category"
                  fullWidth
                  margin="normal"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                >
                  <MenuItem value="Electronics">Electronics</MenuItem>
                  <MenuItem value="Groceries">Groceries</MenuItem>
                  <MenuItem value="Cloths">Cloths</MenuItem>
                  <MenuItem value="Cosmetics">Cosmetics</MenuItem>
                </TextField>

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    mt: 3,
                    py: 1.5,
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    fontSize: "1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)",
                      boxShadow: "0 6px 20px rgba(102, 126, 234, 0.6)",
                    },
                  }}
                  onClick={placeOrder}
                >
                  Place Order
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Orders Table */}
          <Grid item xs={12} lg={8}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: "1px solid #e0e6ed",
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                  <Receipt
                    sx={{
                      fontSize: 32,
                      color: "#667eea",
                      mr: 2,
                    }}
                  />
                  <Typography variant="h5" fontWeight="600">
                    Order History
                  </Typography>
                </Box>

                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#f8f9fb" }}>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                          Date
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                          Category
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                          Amount
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                          Status
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {orders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                            <Typography color="text.secondary">
                              No orders yet. Place your first order!
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        orders.map((order) => (
                          <TableRow
                            key={order._id}
                            sx={{
                              "&:hover": {
                                bgcolor: "#f8f9fb",
                              },
                            }}
                          >
                            <TableCell>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={order.category}
                                size="small"
                                sx={{
                                  bgcolor: "#e8eaf6",
                                  color: "#667eea",
                                  fontWeight: 500,
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>
                              ₹ {order.amount}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={order.status}
                                size="small"
                                color={order.status === "Completed" ? "success" : "default"}
                                sx={{ fontWeight: 500 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default CustomerDashboard;