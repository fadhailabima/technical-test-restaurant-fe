import React, { useState, useEffect } from "react";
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
  TextField,
  InputAdornment,
  Collapse,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  Payments as CashIcon,
  Receipt as ReceiptIcon,
  FilterAlt as FilterIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { paymentService } from "../services/paymentService";
import { orderSessionService } from "../services/orderSessionService";
import PaymentDialog from "../components/PaymentDialog";
import { useAuth } from "../contexts/AuthContext";

const Payments = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRows, setExpandedRows] = useState({});
  const [filters, setFilters] = useState({
    start_date: "",
    end_date: "",
    payment_method: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
  });
  const [summary, setSummary] = useState({
    total_amount: 0,
    total_sessions: 0,
    total_payments: 0,
  });

  const isPelayan = user?.role === "Pelayan";

  const paymentMethods = {
    cash: {
      icon: <CashIcon fontSize="small" />,
      label: "Cash",
      color: "success",
    },
    card: {
      icon: <CreditCardIcon fontSize="small" />,
      label: "Kartu Kredit/Debit",
      color: "primary",
    },
    transfer: {
      icon: <BankIcon fontSize="small" />,
      label: "Transfer Bank",
      color: "info",
    },
  };

  useEffect(() => {
    fetchPayments();
  }, [filters, pagination.page]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        per_page: pagination.per_page,
        ...filters,
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === "" || params[key] === null) {
          delete params[key];
        }
      });

      const response = await paymentService.getPayments(params);
      console.log("Payments response:", response);

      if (response.data) {
        setSessions(response.data.data || []);
        setSummary(response.data.summary || {
          total_amount: 0,
          total_sessions: 0,
          total_payments: 0,
        });
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
      if (error.response?.status === 404) {
        setSessions([]);
      } else {
        toast.error("Gagal memuat data pembayaran");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedPayment(null);
    setOpenDialog(true);
  };

  const handleEdit = (payment) => {
    setSelectedPayment(payment);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus pembayaran ini?")) return;

    try {
      await paymentService.deletePayment(id);
      toast.success("Pembayaran berhasil dihapus");
      fetchPayments();
    } catch (error) {
      toast.error("Gagal menghapus pembayaran");
      console.error(error);
    }
  };

  const handleDialogClose = (refresh) => {
    setOpenDialog(false);
    setSelectedPayment(null);
    if (refresh) {
      fetchPayments();
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to page 1
  };

  const handleClearFilters = () => {
    setFilters({
      start_date: "",
      end_date: "",
      payment_method: "",
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleDownloadReceipt = async (sessionId, customerName) => {
    try {
      const response = await orderSessionService.getReceipt(sessionId);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-session-${sessionId}-${customerName.replace(/\s+/g, '-')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Receipt berhasil didownload");
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast.error("Gagal download receipt");
    }
  };

  const toggleRow = (sessionId) => {
    setExpandedRows((prev) => ({
      ...prev,
      [sessionId]: !prev[sessionId],
    }));
  };

  const getPaymentMethodIcon = (method) => {
    return paymentMethods[method]?.icon || <CashIcon fontSize="small" />;
  };

  const getPaymentMethodLabel = (method) => {
    return paymentMethods[method]?.label || method;
  };

  const getPaymentMethodColor = (method) => {
    return paymentMethods[method]?.color || "default";
  };

  // Search is now done via filters on backend
  const displaySessions = sessions;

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
            Payment Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isPelayan
              ? "Lihat riwayat pembayaran restoran"
              : "Kelola pembayaran restoran Anda"}
          </Typography>
        </Box>
        {!isPelayan && (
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
            }}
          >
            Proses Pembayaran
          </Button>
        )}
      </Stack>

      <Paper sx={{ mb: 3, p: 3, borderRadius: 2 }}>
        {/* Summary Stats */}
        <Stack direction="row" spacing={3} mb={3}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Total Sessions
            </Typography>
            <Typography variant="h6" fontWeight="bold" color="info.main">
              {summary.total_sessions}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Total Payments
            </Typography>
            <Typography variant="h6" fontWeight="bold" color="primary">
              {summary.total_payments}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Total Amount
            </Typography>
            <Typography variant="h6" fontWeight="bold" color="success.main">
              Rp {parseFloat(summary.total_amount || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
            </Typography>
          </Box>
        </Stack>

        {/* Filters */}
        <Box>
          <Typography variant="subtitle2" fontWeight="600" mb={2} color="text.secondary">
            Filter Pembayaran
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="flex-start" flexWrap="wrap">
            <TextField
              label="Tanggal Mulai"
              type="date"
              value={filters.start_date}
              onChange={(e) => handleFilterChange("start_date", e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
              sx={{ 
                minWidth: { xs: '100%', sm: 200 },
                bgcolor: 'white',
                borderRadius: 1,
              }}
            />
            <TextField
              label="Tanggal Akhir"
              type="date"
              value={filters.end_date}
              onChange={(e) => handleFilterChange("end_date", e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
              sx={{ 
                minWidth: { xs: '100%', sm: 200 },
                bgcolor: 'white',
                borderRadius: 1,
              }}
            />
            <TextField
              select
              label="Metode Pembayaran"
              value={filters.payment_method}
              onChange={(e) => handleFilterChange("payment_method", e.target.value)}
              size="small"
              sx={{ 
                minWidth: { xs: '100%', sm: 220 },
                bgcolor: 'white',
                borderRadius: 1,
                '& .MuiSelect-select': {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }
              }}
            >
              <MenuItem value="">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">Semua Metode</Typography>
                </Stack>
              </MenuItem>
              <MenuItem value="cash">
                <Stack direction="row" spacing={1} alignItems="center">
                  <CashIcon fontSize="small" color="success" />
                  <Typography variant="body2">Cash</Typography>
                </Stack>
              </MenuItem>
              <MenuItem value="card">
                <Stack direction="row" spacing={1} alignItems="center">
                  <CreditCardIcon fontSize="small" color="primary" />
                  <Typography variant="body2">Kartu Kredit/Debit</Typography>
                </Stack>
              </MenuItem>
              <MenuItem value="transfer">
                <Stack direction="row" spacing={1} alignItems="center">
                  <BankIcon fontSize="small" color="info" />
                  <Typography variant="body2">Transfer Bank</Typography>
                </Stack>
              </MenuItem>
            </TextField>
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={handleClearFilters}
              size="medium"
              sx={{ 
                textTransform: "none",
                height: 40,
                px: 3,
                borderColor: 'grey.400',
                color: 'text.secondary',
                '&:hover': {
                  borderColor: 'error.main',
                  color: 'error.main',
                  bgcolor: 'error.lighter',
                }
              }}
            >
              Clear Filters
            </Button>
          </Stack>
        </Box>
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
              <TableCell width="50"></TableCell>

              <TableCell>Meja / Customer</TableCell>
              <TableCell align="center" width="100">
                Orders
              </TableCell>
              <TableCell align="right" width="150">
                Total Amount
              </TableCell>
              <TableCell align="center" width="150">
                Payment Method
              </TableCell>
              <TableCell align="center" width="150">
                Paid At
              </TableCell>
              <TableCell align="center" width="120">
                Status
              </TableCell>
              <TableCell align="center" width="100">
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                  <Typography>Loading...</Typography>
                </TableCell>
              </TableRow>
            ) : displaySessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                  <ReceiptIcon
                    sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
                  />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Tidak ada data pembayaran
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tidak ada pembayaran yang sesuai dengan filter
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              displaySessions.map((session) => (
                <React.Fragment key={session.session_id}>
                  {/* Main Session Row */}
                  <TableRow
                    hover
                    sx={{
                      "&:last-child td": { border: 0 },
                      transition: "background-color 0.2s",
                      bgcolor: session.session_status === 'completed' ? 'success.lighter' : 'inherit',
                    }}
                  >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => toggleRow(session.session_id)}
                      >
                        <ExpandIcon
                          sx={{
                            transform: expandedRows[session.session_id]
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                            transition: "transform 0.3s",
                          }}
                        />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600">
                        Meja {session.table_number}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {session.customer_name}
                      </Typography>
                      {session.waiter_name && (
                        <Typography variant="caption" display="block" color="text.secondary">
                          Pelayan: {session.waiter_name}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${session.orders_count} orders`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body1"
                        fontWeight="700"
                        color="success.main"
                      >
                        Rp {parseFloat(session.total_amount || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={getPaymentMethodIcon(session.payment_method)}
                        label={getPaymentMethodLabel(session.payment_method)}
                        color={getPaymentMethodColor(session.payment_method)}
                        sx={{ fontWeight: "bold", minWidth: 120 }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="caption" color="text.secondary">
                        {session.paid_at
                          ? new Date(session.paid_at).toLocaleString("id-ID")
                          : "-"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={session.session_status}
                        size="small"
                        color={session.session_status === 'completed' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="center">
                      {session.session_status === 'completed' ? (
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleDownloadReceipt(session.session_id, session.customer_name)}
                          title="Download Session Receipt PDF"
                        >
                          <DownloadIcon fontSize="small" />
                        </IconButton>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          {session.payments?.length || 0} payments
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>

                  {/* Expanded Row - Payment Details */}
                  <TableRow>
                    <TableCell colSpan={9} sx={{ py: 0, bgcolor: "grey.50" }}>
                      <Collapse
                        in={expandedRows[session.session_id]}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box sx={{ p: 3, m: 2, borderRadius: 2, bgcolor: 'white' }}>
                          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                            💳 Payment Details
                          </Typography>
                          
                          {(!session.payments || session.payments.length === 0) ? (
                            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                              Belum ada payment detail
                            </Typography>
                          ) : (
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.100' }}>
                                  <TableCell>Payment ID</TableCell>
                                  <TableCell>Order Number</TableCell>
                                  <TableCell align="right">Amount</TableCell>
                                  <TableCell align="center">Method</TableCell>
                                  <TableCell>Status</TableCell>
                                  <TableCell>Reference</TableCell>
                                  <TableCell>Paid At</TableCell>
                                  <TableCell align="center">Actions</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {session.payments.map((payment) => (
                                  <TableRow key={payment.id} hover>
                                    <TableCell>
                                      <Chip
                                        label={`#${payment.id}`}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell>{payment.order_number}</TableCell>
                                    <TableCell align="right">
                                      <Typography fontWeight="600" color="success.main">
                                        Rp {parseFloat(payment.amount || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip
                                        icon={getPaymentMethodIcon(payment.payment_method)}
                                        label={getPaymentMethodLabel(payment.payment_method)}
                                        color={getPaymentMethodColor(payment.payment_method)}
                                        size="small"
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Chip
                                        label={payment.status}
                                        size="small"
                                        color={payment.status === 'completed' ? 'success' : 'warning'}
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Typography variant="caption" color="text.secondary">
                                        {payment.reference_number || '-'}
                                      </Typography>
                                    </TableCell>
                                    <TableCell>
                                      <Typography variant="caption" color="text.secondary">
                                        {payment.paid_at ? new Date(payment.paid_at).toLocaleString("id-ID") : '-'}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                        See session receipt
                                      </Typography>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}

                          {/* Session Summary */}
                          <Box sx={{ mt: 2, pt: 2, borderTop: '2px solid', borderColor: 'grey.300' }}>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography variant="body2" color="text.secondary">
                                Session Started: {new Date(session.session_started_at).toLocaleString("id-ID")}
                              </Typography>
                              <Typography variant="h6" fontWeight="bold" color="success.main">
                                Total: Rp {parseFloat(session.total_amount || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <PaymentDialog
        open={openDialog}
        payment={selectedPayment}
        onClose={handleDialogClose}
      />
    </Box>
  );
};

export default Payments;
