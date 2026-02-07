import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Stack,
  Tabs,
  Tab,
  Collapse,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandIcon,
  Receipt as ReceiptIcon,
  Restaurant as RestaurantIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  LocalShipping as ShippingIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { orderSessionService } from "../services/orderSessionService";
import { orderService } from "../services/orderService";
import OrderDialog from "../components/OrderDialog";
import { useAuth } from "../contexts/AuthContext";

const Orders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedRows, setExpandedRows] = useState({});

  const statuses = [
    { value: "all", label: "Semua", icon: <ReceiptIcon /> },
    { value: "active", label: "Active", icon: <ScheduleIcon /> },
    { value: "completed", label: "Completed", icon: <CheckIcon /> },
  ];

  useEffect(() => {
    fetchSessions();
  }, [statusFilter]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;

      const response = await orderSessionService.getSessions(params);
      console.log("Sessions response:", response);

      const sessionsData = response.data?.data || response.data || [];
      
      // Fetch detail untuk setiap session (include orders)
      const sessionsWithOrders = await Promise.all(
        sessionsData.map(async (session) => {
          try {
            const detailResponse = await orderSessionService.getSession(session.id);
            return detailResponse.data?.data || detailResponse.data || session;
          } catch (error) {
            console.error(`Error fetching session ${session.id}:`, error);
            return session;
          }
        })
      );
      
      setSessions(sessionsWithOrders);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      if (error.response?.status === 404) {
        setSessions([]);
      } else {
        toast.error("Gagal memuat data sessions");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    navigate("/orders/new");
  };

  const handleEdit = (order) => {
    navigate(`/orders/edit/${order.id}`);
  };

  const handleAddNewOrderForTable = (tableId, customerName) => {
    // Pre-fill table_id dan customer_name untuk order baru dalam session yang sama
    setSelectedOrder({ 
      prefilledTableId: tableId,
      prefilledCustomerName: customerName
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus order ini?")) return;

    try {
      await orderService.deleteOrder(id);
      toast.success("Order berhasil dihapus");
      fetchSessions();
    } catch (error) {
      toast.error("Gagal menghapus order");
      console.error(error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      toast.success("Status order berhasil diupdate");
      fetchSessions();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Gagal mengupdate status order";
      toast.error(errorMessage);
      console.error("Error updating status:", error);
      console.error("Error response:", error.response?.data);
    }
  };

  const handleDialogClose = (refresh) => {
    setOpenDialog(false);
    setSelectedOrder(null);
    if (refresh) {
      fetchSessions();
    }
  };

  const toggleRow = (sessionId) => {
    setExpandedRows((prev) => ({
      ...prev,
      [sessionId]: !prev[sessionId],
    }));
  };

  const getSessionStatusColor = (status) => {
    const colors = {
      active: "info",
      completed: "success",
      cancelled: "error",
    };
    return colors[status] || "default";
  };

  const getSessionStatusLabel = (status) => {
    const labels = {
      active: "Active",
      completed: "Completed",
      cancelled: "Cancelled",
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      open: "warning",
      preparing: "info",
      ready: "success",
      served: "default",
      closed: "default",
      cancelled: "error",
    };
    return colors[status] || "default";
  };

  const getStatusLabel = (status) => {
    const labels = {
      open: "Open",
      preparing: "Diproses",
      ready: "Siap",
      served: "Dihidangkan",
      closed: "Selesai",
      cancelled: "Dibatalkan",
    };
    return labels[status] || status;
  };

  const getPaymentStatusLabel = (status) => {
    const labels = {
      unpaid: "Belum Bayar",
      paid: "Lunas",
      partial: "Sebagian",
    };
    return labels[status] || status;
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      unpaid: "error",
      paid: "success",
      partial: "warning",
    };
    return colors[status] || "default";
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      open: "preparing",
      preparing: "ready",
      ready: "served",
      // served tidak ada next status, close otomatis setelah payment
    };
    return statusFlow[currentStatus];
  };

  const canUpdateStatus = (status) => {
    // Tidak bisa update jika sudah closed/cancelled atau sudah served
    // Served tidak bisa diupdate karena close otomatis setelah payment
    return status !== "closed" && status !== "cancelled" && status !== "served";
  };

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
            Order Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Kelola pesanan restoran Anda
          </Typography>
        </Box>
        {user?.role !== 'Kasir' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            size="large"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              px: 4,
              py: 1.5,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
              },
            }}
          >
            Buat Pesanan Baru
          </Button>
        )}
      </Stack>

      <Paper sx={{ mb: 3, borderRadius: 2, overflow: "hidden" }}>
        <Tabs
          value={statusFilter}
          onChange={(e, newValue) => setStatusFilter(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          {statuses.map((status) => (
            <Tab
              key={status.value}
              value={status.value}
              icon={status.icon}
              iconPosition="start"
              label={status.label}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem",
              }}
            />
          ))}
        </Tabs>
      </Paper>

      <TableContainer
        component={Paper}
        sx={{ borderRadius: 2, boxShadow: "0 1px 3px rgba(0,0,0,0.12)" }}
      >
        <Table>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: "primary.main",
                "& .MuiTableCell-root": {
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "0.95rem",
                },
              }}
            >
              <TableCell width="60"></TableCell>

              <TableCell>Meja / Customer</TableCell>
              <TableCell align="center" width="120">
                Total Orders
              </TableCell>
              <TableCell align="right" width="150">
                Total Amount
              </TableCell>
              <TableCell align="center" width="150">
                Status
              </TableCell>
              <TableCell align="center" width="120">
                Payment
              </TableCell>
              <TableCell align="center" width="200">
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                  <Typography>Loading...</Typography>
                </TableCell>
              </TableRow>
            ) : sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {statusFilter === "all"
                      ? "Tidak ada data session"
                      : `Tidak ada session dengan status ${getSessionStatusLabel(statusFilter).toLowerCase()}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {statusFilter === "all"
                      ? 'Klik tombol "Buat Pesanan" untuk menambahkan order baru'
                      : "Silakan pilih status lain atau buat order baru"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((session) => {
                const totalAmount = (session.orders || []).reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
                const hasUnpaid = (session.orders || []).some(o => o.payment_status === 'unpaid' || o.payment_status === 'partial');
                
                return (
                <>
                  <TableRow
                    key={session.id}
                    hover
                    sx={{
                      transition: "background-color 0.2s",
                      bgcolor: hasUnpaid ? 'warning.lighter' : 'inherit',
                      borderLeft: '4px solid',
                      borderLeftColor: hasUnpaid ? 'warning.main' : 'success.main',
                    }}
                  >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => toggleRow(session.id)}
                        sx={{
                          transform: expandedRows[session.id]
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                          transition: "transform 0.3s",
                        }}
                      >
                        <ExpandIcon />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box>
                          <Typography variant="body2" fontWeight="600">
                            Meja {session.table?.table_number || "-"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {session.customer_name}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" display="block" sx={{ fontSize: '0.65rem' }}>
                            Started: {new Date(session.started_at).toLocaleString('id-ID')}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${(session.orders || []).length} order`}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="700">
                        Rp {totalAmount.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getSessionStatusLabel(session.status)}
                        color={getSessionStatusColor(session.status)}
                        sx={{ fontWeight: "bold", minWidth: 100 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={hasUnpaid ? "Belum Bayar" : "Lunas"}
                        color={hasUnpaid ? "error" : "success"}
                        size="small"
                        sx={{ fontWeight: "600" }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack
                        direction="row"
                        spacing={1}
                        justifyContent="center"
                      >
                        {user?.role !== 'Kasir' && session.status === 'active' && (
                          <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            onClick={() => handleAddNewOrderForTable(session.table_id, session.customer_name)}
                            sx={{ textTransform: "none", fontSize: "0.75rem" }}
                            disabled={session.orders?.some(order => 
                              ['open', 'preparing'].includes(order.status)
                            )}
                          >
                            + Order
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                  {/* Expanded Content - List Orders dalam Session */}
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 0, bgcolor: "grey.50" }}>
                      <Collapse
                        in={expandedRows[session.id]}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box sx={{ p: 3, m: 2, borderRadius: 2, bgcolor: 'white' }}>
                          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                            📋 Daftar Order dalam Session
                          </Typography>
                          
                          {(session.orders || []).length === 0 ? (
                            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                              Belum ada order dalam session ini
                            </Typography>
                          ) : (
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.100' }}>
                                  <TableCell>Order ID</TableCell>
                                  <TableCell>Total Items</TableCell>
                                  <TableCell align="right">Amount</TableCell>
                                  <TableCell align="center">Status</TableCell>
                                  <TableCell align="center">Payment</TableCell>
                                  <TableCell align="center">Actions</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {session.orders.map((order) => {
                                  const canUpdate = order.status === 'open' || order.status === 'preparing';
                                  return (
                                    <TableRow key={order.id} hover>
                                      <TableCell>
                                        <Typography variant="body2" fontWeight="600">
                                          #{order.id}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        {order.items?.length || 0} item
                                      </TableCell>
                                      <TableCell align="right">
                                        <Typography variant="body2" fontWeight="600">
                                          Rp {parseFloat(order.total || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Chip
                                          label={getStatusLabel(order.status)}
                                          color={getStatusColor(order.status)}
                                          size="small"
                                          sx={{ fontWeight: '600' }}
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        <Chip
                                          label={getPaymentStatusLabel(order.payment_status)}
                                          color={getPaymentStatusColor(order.payment_status)}
                                          size="small"
                                          sx={{ fontWeight: '600' }}
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        <Stack direction="row" spacing={0.5} justifyContent="center">
                                          {user?.role !== 'Kasir' && getNextStatus(order.status) && (
                                            <Button
                                              size="small"
                                              variant="contained"
                                              color="success"
                                              onClick={() => handleStatusChange(order.id, getNextStatus(order.status))}
                                              sx={{ textTransform: "none", fontSize: "0.7rem", px: 1 }}
                                            >
                                              {getNextStatus(order.status) === "preparing" && "Proses"}
                                              {getNextStatus(order.status) === "ready" && "Siap"}
                                              {getNextStatus(order.status) === "served" && "Hidangkan"}
                                            </Button>
                                          )}
                                          {user?.role !== 'Kasir' && canUpdate && (
                                            <IconButton
                                              size="small"
                                              color="primary"
                                              onClick={() => handleEdit(order)}
                                              title="Tambah item"
                                            >
                                              <EditIcon fontSize="small" />
                                            </IconButton>
                                          )}
                                        </Stack>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          )}
                          
                          <Divider sx={{ my: 2 }} />
                          
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6" fontWeight="bold">
                              Total Session:
                            </Typography>
                            <Typography variant="h6" fontWeight="bold" color="primary">
                              Rp {totalAmount.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                            </Typography>
                          </Stack>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <OrderDialog
        open={openDialog}
        order={selectedOrder}
        onClose={handleDialogClose}
      />
    </Box>
  );
};

export default Orders;
