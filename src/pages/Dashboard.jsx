import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import {
  Restaurant as RestaurantIcon,
  TableBar as TableBarIcon,
  ShoppingCart as ShoppingCartIcon,
  Receipt as ReceiptIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { orderService } from "../services/orderService";
import { tableService } from "../services/tableService";
import { reportService } from "../services/reportService";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState({
    today: { orders: 0, revenue: 0 },
    this_month: { revenue: 0 },
  });
  const [bestSellers, setBestSellers] = useState([]);
  const [period, setPeriod] = useState("week");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchStaffData();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [period]);

  const getDateRange = () => {
    const today = new Date();
    const endDate = today.toISOString().split('T')[0];
    let startDate;

    switch(period) {
      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        startDate = weekAgo.toISOString().split('T')[0];
        break;
      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        startDate = monthAgo.toISOString().split('T')[0];
        break;
      case 'year':
        const yearAgo = new Date(today);
        yearAgo.setFullYear(today.getFullYear() - 1);
        startDate = yearAgo.toISOString().split('T')[0];
        break;
      default:
        startDate = endDate;
    }

    return { startDate, endDate };
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      await Promise.all([
        fetchSummary().catch(err => console.error('Summary error:', err)),
        fetchBestSellers(startDate, endDate).catch(err => console.error('Best sellers error:', err)),
      ]);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffData = async () => {
    // Only fetch staff dashboard for initial load, not for reports
    if (isPelayan) {
      setLoading(true);
      try {
        const response = await reportService.getStaffDashboard();
        console.log("Staff Dashboard response:", response);
        const data = response.data?.data || response.data || {};
        console.log("Staff Dashboard data extracted:", data);
        setDashboardData(data);
      } catch (error) {
        console.error("Error fetching staff dashboard data:", error);
        setDashboardData({
          active_sessions: 0,
          my_stats: {
            my_orders_today: 0,
            my_active_sessions: [],
            pending_orders: [],
          },
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await reportService.getSummary();
      const data = response.data?.data || response.data || {};
      setSummary(data);
    } catch (error) {
      console.error("Error fetching summary:", error);
      setSummary({
        today: { orders: 0, revenue: 0 },
        this_month: { revenue: 0 },
      });
    }
  };

  const fetchBestSellers = async (startDate, endDate) => {
    try {
      const response = await reportService.getBestSellers({ 
        start_date: startDate, 
        end_date: endDate,
        limit: 10 
      });
      const data = response.data?.data?.best_sellers || response.data?.best_sellers || [];
      setBestSellers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching best sellers:", error);
      setBestSellers([]);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Use different endpoint based on role
      const isPelayanOrKasir = user?.role === "Pelayan" || user?.role === "Kasir";
      const response = isPelayanOrKasir 
        ? await reportService.getStaffDashboard()
        : await reportService.getDashboard();
      
      console.log("Dashboard response:", response);
      
      // Extract data from response - handle different response structures
      const data = response.data?.data || response.data || {};
      console.log("Dashboard data extracted:", data);
      
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      console.error("Error details:", error.response?.data);
      
      // Set empty data on error
      setDashboardData({
        active_sessions: 0,
        total_orders: 0,
        tables: { available: 0, occupied: 0, reserved: 0 },
        orders_by_status: { open: 0, preparing: 0, ready: 0, served: 0 },
        active_sessions_detail: [],
        my_stats: {
          my_orders_today: 0,
          my_active_sessions: [],
          pending_orders: [],
        },
      });
    } finally {
      setLoading(false);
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

  const isPelayan = user?.role === "Pelayan";
  const isKasir = user?.role === "Kasir";

  const pelayanStatCards = [
    {
      title: "Pesanan Saya Hari Ini",
      value: dashboardData?.my_stats?.my_orders_today || 0,
      icon: <ReceiptIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      shadowColor: "rgba(102, 126, 234, 0.3)",
    },
    {
      title: "Sesi Aktif",
      value: dashboardData?.active_sessions || 0,
      icon: <ShoppingCartIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      shadowColor: "rgba(240, 147, 251, 0.3)",
    },
    {
      title: "Total Orders",
      value: dashboardData?.total_orders || 0,
      icon: <RestaurantIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      shadowColor: "rgba(67, 233, 123, 0.3)",
    },
    {
      title: "Meja Tersedia",
      value: dashboardData?.available_tables || 0,
      icon: <TableBarIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      shadowColor: "rgba(250, 112, 154, 0.3)",
    },
  ];

  const statCards = [
    {
      title: "Pesanan Hari Ini",
      value: summary.today?.orders || 0,
      icon: <ReceiptIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      shadowColor: "rgba(102, 126, 234, 0.3)",
    },
    {
      title: "Pendapatan Hari Ini",
      value: `Rp ${parseFloat(summary.today?.revenue || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`,
      icon: <MoneyIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      shadowColor: "rgba(240, 147, 251, 0.3)",
    },
    {
      title: "Pendapatan Bulan Ini",
      value: `Rp ${parseFloat(summary.this_month?.revenue || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`,
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      shadowColor: "rgba(67, 233, 123, 0.3)",
    },
  ];

  const kasirStatCards = [
    {
      title: "Pesanan Hari Ini",
      value: summary.today?.orders || 0,
      icon: <ReceiptIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      shadowColor: "rgba(102, 126, 234, 0.3)",
    },
    {
      title: "Pendapatan Hari Ini",
      value: `Rp ${parseFloat(summary.today?.revenue || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`,
      icon: <MoneyIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      shadowColor: "rgba(240, 147, 251, 0.3)",
    },
    {
      title: "Pendapatan Bulan Ini",
      value: `Rp ${parseFloat(summary.this_month?.revenue || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`,
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      shadowColor: "rgba(67, 233, 123, 0.3)",
    },
  ];

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={{ xs: 2, sm: 0 }}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Dashboard {user?.role || 'Restoran'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Lihat laporan dan statistik restoran Anda
          </Typography>
        </Box>
        {!isPelayan && (
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={(e, newPeriod) => newPeriod && setPeriod(newPeriod)}
            size="small"
            sx={{ bgcolor: "white" }}
          >
            <ToggleButton value="week" sx={{ px: 3 }}>
              Minggu Ini
            </ToggleButton>
            <ToggleButton value="month" sx={{ px: 3 }}>
              Bulan Ini
            </ToggleButton>
            <ToggleButton value="year" sx={{ px: 3 }}>
              Tahun Ini
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </Stack>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Typography variant="h6" color="text.secondary">Loading...</Typography>
        </Box>
      )}

      {!loading && (
        <>
          <Grid container spacing={3} mb={3}>
            {(isPelayan ? pelayanStatCards : isKasir ? kasirStatCards : statCards).map((card, index) => (
              <Grid item xs={12} sm={4} key={index}>
                <Card
                  sx={{
                    borderRadius: 3,
                    background: card.gradient,
                    color: "white",
                    transition: "transform 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ mb: 2, opacity: 0.9 }}>{card.icon}</Box>
                    <Typography variant="h4" fontWeight="bold" mb={1}>
                      {card.value}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      {card.title}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Best Sellers Table */}
          {!isPelayan && (
            <Paper sx={{ borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", mb: 3 }}>
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  🏆 Menu Terlaris
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.100' }}>
                        <TableCell>Rank</TableCell>
                        <TableCell>Menu</TableCell>
                        <TableCell align="center">Terjual</TableCell>
                        <TableCell align="right">Revenue</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {bestSellers.slice(0, 5).map((item, index) => (
                        <TableRow key={index} hover>
                          <TableCell>
                            <Chip 
                              label={`#${index + 1}`} 
                              size="small" 
                              color={index === 0 ? "warning" : "default"}
                            />
                          </TableCell>
                          <TableCell>{item.menu_name}</TableCell>
                          <TableCell align="center">
                            <Chip label={`${item.total_quantity}x`} size="small" color="primary" />
                          </TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="700" color="success.main">
                              Rp {parseFloat(item.total_revenue || 0).toLocaleString("id-ID")}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Paper>
          )}

          {/* Pelayan-specific sections */}
          {isPelayan && dashboardData?.my_stats?.my_active_sessions && dashboardData.my_stats.my_active_sessions.length > 0 && (
            <Paper sx={{ borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", mb: 3 }}>
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  🔥 Sesi Aktif Saya
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.100' }}>
                        <TableCell>Session</TableCell>
                        <TableCell>Meja</TableCell>
                        <TableCell>Customer</TableCell>
                        <TableCell align="center">Orders</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {dashboardData.my_stats.my_active_sessions.map((session) => (
                        <TableRow key={session.session_id} hover>
                          <TableCell>
                            <Chip label={`#${session.session_id}`} size="small" color="info" />
                          </TableCell>
                          <TableCell>{session.table_number}</TableCell>
                          <TableCell>{session.customer_name}</TableCell>
                          <TableCell align="center">
                            <Chip label={session.orders_count} size="small" color="primary" />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={session.latest_order_status} 
                              size="small" 
                              color={
                                session.latest_order_status === 'served' ? 'success' :
                                session.latest_order_status === 'ready' ? 'info' :
                                session.latest_order_status === 'preparing' ? 'warning' : 'default'
                              }
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="700" color="success.main">
                              Rp {parseFloat(session.total_amount || 0).toLocaleString("id-ID")}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Paper>
          )}

          {isPelayan && dashboardData?.my_stats?.pending_orders && dashboardData.my_stats.pending_orders.length > 0 && (
            <Paper sx={{ borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  ⏳ Pesanan Pending
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.100' }}>
                        <TableCell>Order Number</TableCell>
                        <TableCell>Meja</TableCell>
                        <TableCell>Customer</TableCell>
                        <TableCell align="center">Items</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Waktu</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {dashboardData.my_stats.pending_orders.map((order) => (
                        <TableRow key={order.order_number} hover>
                          <TableCell>
                            <Chip label={order.order_number} size="small" color="info" />
                          </TableCell>
                          <TableCell>{order.table_number}</TableCell>
                          <TableCell>{order.customer_name}</TableCell>
                          <TableCell align="center">
                            <Chip label={order.items_count} size="small" color="primary" />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={order.status} 
                              size="small" 
                              color={order.status === 'open' ? 'warning' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">
                              {new Date(order.created_at).toLocaleString('id-ID')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default Dashboard;
