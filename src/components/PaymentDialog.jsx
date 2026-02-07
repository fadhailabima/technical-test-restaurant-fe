import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  IconButton,
  Stack,
  Divider,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
} from "@mui/material";
import {
  Close as CloseIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  Payments as CashIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { paymentService } from "../services/paymentService";
import { orderSessionService } from "../services/orderSessionService";

const PaymentDialog = ({ open, payment, onClose }) => {
  const [formData, setFormData] = useState({
    session_id: "",
    payment_method: "cash",
    amount: "",
    reference_number: "",
    notes: "",
  });
  const [displayAmount, setDisplayAmount] = useState("");
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    { value: "cash", label: "Cash", icon: <CashIcon /> },
    { value: "card", label: "Kartu Kredit/Debit", icon: <CreditCardIcon /> },
    { value: "qris", label: "QRIS", icon: <CreditCardIcon /> },
    { value: "gopay", label: "GoPay", icon: <CreditCardIcon /> },
    { value: "ovo", label: "OVO", icon: <CreditCardIcon /> },
    { value: "dana", label: "DANA", icon: <CreditCardIcon /> },
  ];

  const formatRupiah = (value) => {
    if (!value) return "";
    const number = parseFloat(value);
    return new Intl.NumberFormat("id-ID").format(number);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, ""); // Remove non-numeric
    setFormData({ ...formData, amount: value });
    setDisplayAmount(value ? formatRupiah(value) : "");
  };

  const handlePaymentMethodChange = (method) => {
    setFormData({ ...formData, payment_method: method });
    
    // If non-cash payment, auto-fill amount with total unpaid orders
    if (method !== 'cash' && selectedSession) {
      const unpaidOrders = selectedSession.orders?.filter(
        o => o.payment_status === 'unpaid' || o.payment_status === 'partial'
      ) || [];
      const totalAmount = unpaidOrders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);
      setFormData(prev => ({ ...prev, payment_method: method, amount: totalAmount.toString() }));
      setDisplayAmount(formatRupiah(totalAmount.toString()));
    }
  };

  useEffect(() => {
    if (open) {
      fetchSessions();
      if (payment) {
        setFormData({
          session_id: payment.session_id || "",
          payment_method: payment.payment_method || "cash",
          amount: payment.amount || "",
          reference_number: payment.reference_number || "",
          notes: payment.notes || "",
        });
        setDisplayAmount(payment.amount ? formatRupiah(payment.amount) : "");
      } else {
        setFormData({
          session_id: "",
          payment_method: "cash",
          amount: "",
          reference_number: "",
          notes: "",
        });
        setDisplayAmount("");
        setSelectedSession(null);
      }
    }
  }, [open, payment]);

  const fetchSessions = async () => {
    try {
      // Fetch active sessions with unpaid orders
      const response = await orderSessionService.getSessions({ 
        status: "active"
      });
      const sessionsData = response.data?.data || response.data || [];
      
      // Filter sessions that have at least one unpaid/partial order
      const unpaidSessions = [];
      for (const session of sessionsData) {
        // Fetch session detail to get orders
        const sessionDetail = await orderSessionService.getSession(session.id);
        const sessionData = sessionDetail.data?.data || sessionDetail.data;
        
        // Check if has unpaid orders
        const hasUnpaid = sessionData.orders?.some(
          o => o.payment_status === 'unpaid' || o.payment_status === 'partial'
        );
        
        if (hasUnpaid && sessionData.orders?.some(o => o.status === 'served')) {
          unpaidSessions.push({
            ...session,
            orders: sessionData.orders,
            table_number: sessionData.table?.table_number
          });
        }
      }
      
      setSessions(unpaidSessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      setSessions([]);
    }
  };

  const handleSessionChange = (value) => {
    const selected = sessions.find((s) => s.id === parseInt(value));
    setSelectedSession(selected);
    
    if (selected) {
      setFormData({
        ...formData,
        session_id: selected.id
      });
      
      // Calculate total dari semua unpaid order dalam session
      const unpaidOrders = selected.orders?.filter(
        o => o.payment_status === 'unpaid' || o.payment_status === 'partial'
      ) || [];
      
      const totalAmount = unpaidOrders.reduce((sum, order) => {
        return sum + parseFloat(order.total || 0);
      }, 0);
      
      // Auto-fill amount only for non-cash payment methods
      if (formData.payment_method !== 'cash') {
        setFormData((prev) => ({ ...prev, amount: totalAmount.toString() }));
        setDisplayAmount(formatRupiah(totalAmount.toString()));
      } else {
        // For cash, clear amount to let user input
        setFormData(prev => ({ ...prev, amount: "" }));
        setDisplayAmount("");
      }
    } else {
      setSelectedSession(null);
      setFormData(prev => ({ ...prev, amount: "" }));
      setDisplayAmount("");
    }
  };

  const calculateChange = () => {
    if (!selectedSession || !formData.amount) return 0;
    const unpaidOrders = selectedSession.orders?.filter(
      o => o.payment_status === 'unpaid' || o.payment_status === 'partial'
    ) || [];
    const totalAmount = unpaidOrders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);
    const change = parseFloat(formData.amount) - totalAmount;
    return change > 0 ? change : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.session_id) {
      toast.error("Pilih session terlebih dahulu");
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error("Masukkan jumlah pembayaran yang valid");
      return;
    }

    const unpaidOrders = selectedSession.orders?.filter(
      o => o.payment_status === 'unpaid' || o.payment_status === 'partial'
    ) || [];
    const totalAmount = unpaidOrders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);
    if (parseFloat(formData.amount) < totalAmount) {
      toast.error("Jumlah pembayaran kurang dari total semua order");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        session_id: formData.session_id,
        payment_method: formData.payment_method,
        amount: parseFloat(formData.amount),
      };
      
      // Add optional fields
      if (formData.reference_number) {
        payload.reference_number = formData.reference_number;
      }
      if (formData.notes) {
        payload.notes = formData.notes;
      }

      const response = await paymentService.createBulkPayment(payload);
      
      // Check if response contains receipt_url
      if (response.data?.data?.receipt_url) {
        toast.success(
          <div>
            <p>Pembayaran berhasil! Session completed.</p>
            <button
              onClick={() => handleDownloadReceipt(response.data.data.receipt_url)}
              style={{ marginTop: '8px', padding: '4px 8px', cursor: 'pointer' }}
            >
              Download Receipt
            </button>
          </div>,
          { duration: 6000 }
        );
      } else {
        toast.success("Pembayaran berhasil diproses untuk semua order dalam session");
      }
      
      onClose(true);
    } catch (error) {
      toast.error(
        payment ? "Gagal mengupdate pembayaran" : "Gagal memproses pembayaran",
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReceipt = async (receiptUrl) => {
    try {
      // Extract session ID from URL like "/api/order-sessions/1/receipt"
      const sessionId = receiptUrl.match(/order-sessions\/(\d+)/)?.[1];
      if (!sessionId) {
        toast.error("Invalid receipt URL");
        return;
      }

      const response = await orderSessionService.getReceipt(sessionId);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-session-${sessionId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Receipt downloaded successfully");
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast.error("Failed to download receipt");
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          {payment ? "Edit Pembayaran" : "Proses Pembayaran"}
        </Typography>
        <IconButton onClick={() => onClose(false)} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              select
              label="Pilih Session (Meja & Customer)"
              value={selectedSession ? selectedSession.id : ""}
              onChange={(e) => handleSessionChange(e.target.value)}
              fullWidth
              required
              disabled={!!payment}
              helperText={sessions.length === 0 ? "Tidak ada session yang siap dibayar" : "Pilih session untuk melihat detail"}
            >
              {sessions.length === 0 ? (
                <MenuItem disabled>Tidak ada session yang siap dibayar</MenuItem>
              ) : (
                sessions.map((session) => {
                  const unpaidCount = session.orders?.filter(o => o.payment_status === 'unpaid' || o.payment_status === 'partial').length || 0;
                  return (
                    <MenuItem key={session.id} value={session.id}>
                      Meja {session.table_number} - {session.customer_name} ({unpaidCount} order unpaid)
                    </MenuItem>
                  );
                })
              )}
            </TextField>

            {selectedSession && selectedSession.orders && (
              <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Detail Session
                </Typography>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Session ID:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      #{selectedSession.id}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Meja:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {selectedSession.table_number}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Customer:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {selectedSession.customer_name}
                    </Typography>
                  </Stack>
                  
                  <Divider sx={{ my: 1 }} />
                  
                  <Typography variant="caption" fontWeight="bold" color="primary">
                    Order yang Belum Dibayar:
                  </Typography>
                  
                  {selectedSession.orders.filter(o => o.payment_status === 'unpaid' || o.payment_status === 'partial').map((order) => (
                    <Stack key={order.id} direction="row" justifyContent="space-between" sx={{ pl: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Order #{order.id} ({order.items?.length || 0} item):
                      </Typography>
                      <Typography variant="body2" fontWeight="500">
                        Rp {parseFloat(order.total || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                      </Typography>
                    </Stack>
                  ))}
                  
                  <Divider />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body1" fontWeight="bold">
                      Total yang Harus Dibayar:
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight="bold"
                      color="primary"
                    >
                      Rp {selectedSession.orders.filter(o => o.payment_status === 'unpaid' || o.payment_status === 'partial').reduce((sum, order) => sum + parseFloat(order.total || 0), 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            )}

            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1 }}>
                Metode Pembayaran
              </FormLabel>
              <RadioGroup
                value={formData.payment_method}
                onChange={(e) => handlePaymentMethodChange(e.target.value)}
              >
                {paymentMethods.map((method) => (
                  <FormControlLabel
                    key={method.value}
                    value={method.value}
                    control={<Radio />}
                    label={
                      <Stack direction="row" spacing={1} alignItems="center">
                        {method.icon}
                        <Typography>{method.label}</Typography>
                      </Stack>
                    }
                  />
                ))}
              </RadioGroup>
            </FormControl>

            <TextField
              type="text"
              label="Jumlah Dibayar"
              value={displayAmount}
              onChange={handleAmountChange}
              fullWidth
              required
              placeholder="0"
              disabled={formData.payment_method !== 'cash'}
              helperText={
                formData.payment_method !== 'cash' 
                  ? "Untuk pembayaran non-cash, jumlah otomatis sesuai total tagihan"
                  : selectedSession && selectedSession.orders &&
                    `Minimum: Rp ${selectedSession.orders.filter(o => o.payment_status === 'unpaid' || o.payment_status === 'partial').reduce((sum, order) => sum + parseFloat(order.total || 0), 0).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`
              }
            />

            <TextField
              type="text"
              label="Nomor Referensi (Optional)"
              value={formData.reference_number}
              onChange={(e) =>
                setFormData({ ...formData, reference_number: e.target.value })
              }
              fullWidth
              placeholder="Contoh: TRX123456"
              helperText="Untuk pembayaran non-cash"
            />

            <TextField
              type="text"
              label="Catatan (Optional)"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              fullWidth
              multiline
              rows={2}
              placeholder="Catatan tambahan"
            />

            {selectedSession && selectedSession.orders && formData.amount && formData.payment_method === "cash" && (
              <Paper
                sx={{
                  p: 2,
                  bgcolor:
                    calculateChange() >= 0 ? "success.light" : "error.light",
                  color: "white",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="h6" fontWeight="bold">
                    Kembalian:
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    Rp {calculateChange().toLocaleString("id-ID", { maximumFractionDigits: 0 })}
                  </Typography>
                </Stack>
              </Paper>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => onClose(false)} sx={{ textTransform: "none" }}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              loading || 
              !formData.amount || 
              parseFloat(formData.amount) <= 0 ||
              (selectedSession && selectedSession.orders && parseFloat(formData.amount) < selectedSession.orders.filter(o => o.payment_status === 'unpaid' || o.payment_status === 'partial').reduce((sum, order) => sum + parseFloat(order.total || 0), 0))
            }
            sx={{ textTransform: "none", px: 4 }}
          >
            {loading
              ? "Memproses..."
              : payment
                ? "Update"
                : "Proses Pembayaran"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PaymentDialog;
