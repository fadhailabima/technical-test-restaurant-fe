import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Stack,
  IconButton,
} from "@mui/material";
import {
  AttachMoney as MoneyIcon,
  Receipt as ReceiptIcon,
  ShoppingCart as CartIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon,
  Payment as PaymentIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { orderService } from "../services/orderService";
import { paymentService } from "../services/paymentService";
import { toast } from "react-hot-toast";

const CashierDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [completedOrders, setCompletedOrders] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [stats, setStats] = useState({
    today_orders: 0,
    today_revenue: 0,
    pending_payments: 0,
    completed_payments: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchCompletedOrders(),
        fetchRecentPayments(),
        fetchStats(),
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedOrders = async () => {
    try {
      const response = await orderService.getOrders({ status: "completed" });
      const data = response.data?.data || response.data || [];
      setCompletedOrders(data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching completed orders:", error);
      setCompletedOrders([]);
    }
  };

  const fetchRecentPayments = async () => {
    try {
      const response = await paymentService.getPayments();
      const data = response.data?.data || response.data || [];
      setRecentPayments(data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching payments:", error);
      setRecentPayments([]);
    }
  };

  const fetchStats = async () => {
    try {
      // Simulasi stats - nanti bisa diganti dengan API endpoint khusus
      setStats({
        today_orders: 0,
        today_revenue: 0,
        pending_payments: completedOrders.length,
        completed_payments: recentPayments.length,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const statCards = [
    {
      title: "Pesanan Hari Ini",
      value: stats.today_orders,
      icon: <CartIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      shadowColor: "rgba(102, 126, 234, 0.3)",
    },
    {
      title: "Pendapatan Hari Ini",
      value: `Rp ${parseFloat(stats.today_revenue || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`,
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      shadowColor: "rgba(240, 147, 251, 0.3)",
    },
    {
      title: "Menunggu Pembayaran",
      value: stats.pending_payments,
      icon: <ReceiptIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      shadowColor: "rgba(79, 172, 254, 0.3)",
    },
    {
      title: "Pembayaran Selesai",
      value: stats.completed_payments,
      icon: <MoneyIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      shadowColor: "rgba(67, 233, 123, 0.3)",
    },
  ];

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Kasir Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatDate(currentTime)} - {formatTime(currentTime)}
          </Typography>
        </Box>
        <IconButton
          onClick={fetchData}
          sx={{
            bgcolor: "primary.main",
            color: "white",
            "&:hover": {
              bgcolor: "primary.dark",
            },
          }}
        >
          <RefreshIcon />
        </IconButton>
      </Stack>

      <Paper
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 4,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          borderRadius: 3,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 2,
              bgcolor: "rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Selamat Bekerja, {user?.name}!
            </Typography>
            <Chip
              label="KASIR"
              size="small"
              sx={{
                bgcolor: "rgba(255, 255, 255, 0.3)",
                color: "white",
                fontWeight: "bold",
              }}
            />
          </Box>
        </Stack>
      </Paper>

      <Grid container spacing={3} mb={4}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: "100%",
                borderRadius: 3,
                background: card.gradient,
                color: "white",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: `0 12px 24px ${card.shadowColor}`,
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 64,
                      height: 64,
                      borderRadius: 2,
                      bgcolor: "rgba(255, 255, 255, 0.2)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                      {card.title}
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {card.value}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight="bold">
                Order Siap Dibayar
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<PaymentIcon />}
                onClick={() => navigate("/payments")}
                sx={{ textTransform: "none" }}
              >
                Proses Pembayaran
              </Button>
            </Stack>
            <TableContainer sx={{ maxHeight: 400 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Meja</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {completedOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          Tidak ada order yang menunggu pembayaran
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    completedOrders.map((order) => (
                      <TableRow key={order.id} hover>
                        <TableCell>
                          <Chip
                            label={`#${order.id}`}
                            size="small"
                            color="primary"
                          />
                        </TableCell>
                        <TableCell>
                          {order.table?.table_number || "-"}
                        </TableCell>
                        <TableCell>{order.customer_name}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="700" color="success.main">
                            Rp{" "}
                            {parseFloat(order.total || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight="bold">
                Pembayaran Terakhir
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate("/payments")}
                sx={{ textTransform: "none" }}
              >
                Lihat Semua
              </Button>
            </Stack>
            <TableContainer sx={{ maxHeight: 400 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Payment ID</TableCell>
                    <TableCell>Order</TableCell>
                    <TableCell>Metode</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentPayments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          Belum ada pembayaran hari ini
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentPayments.map((payment) => (
                      <TableRow key={payment.id} hover>
                        <TableCell>
                          <Chip
                            label={`#${payment.id}`}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>#{payment.order_id}</TableCell>
                        <TableCell>
                          <Chip
                            label={payment.payment_method}
                            size="small"
                            sx={{ textTransform: "capitalize" }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="700">
                            Rp{" "}
                            {parseFloat(payment.amount_paid || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CashierDashboard;
