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
  Chip,
} from "@mui/material";
import {
  Close as CloseIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { orderService } from "../services/orderService";
import { tableService } from "../services/tableService";
import { menuService } from "../services/menuService";

const formatRupiah = (price) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(parseFloat(price || 0));
};

const OrderDialog = ({ open, order, onClose }) => {
  const [formData, setFormData] = useState({
    table_id: "",
    customer_name: "",
    items: [],
  });
  const [orderDetail, setOrderDetail] = useState(null);
  const [tables, setTables] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [menus, setMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTables();
      fetchMenus();
      if (order && order.id) {
        // Edit existing order - Fetch detail order untuk data lengkap
        fetchOrderDetail();
      } else {
        // Create new order - fetch all orders untuk validasi
        fetchAllOrders();
        setFormData({
          table_id: order?.prefilledTableId || "",
          customer_name: order?.prefilledCustomerName || "",
          items: [],
        });
      }
    }
  }, [open, order]);

  const fetchOrderDetail = async () => {
    try {
      const response = await orderService.getOrderById(order.id);
      const orderData = response.data?.data || response.data;
      setOrderDetail(orderData);
      
      // Map items dari API ke format yang digunakan form
      const mappedItems = (orderData.items || []).map(item => ({
        menu_id: item.menu_id,
        menu_name: item.menu?.name || item.menu_name,
        quantity: item.quantity,
        price: parseFloat(item.price || 0),
        subtotal: parseFloat(item.subtotal || 0),
      }));
      
      // Dengan order_sessions, ambil table_id dan customer_name dari order_session
      const tableId = orderData.order_session?.table_id || orderData.table_id || "";
      const customerName = orderData.order_session?.customer_name || orderData.customer_name || "";
      
      console.log("OrderDialog - fetchOrderDetail:", { tableId, customerName, orderData });
      
      setFormData({
        table_id: tableId,
        customer_name: customerName,
        items: mappedItems,
      });
    } catch (error) {
      console.error("Error fetching order detail:", error);
      toast.error("Gagal memuat detail order");
    }
  };

  const fetchAllOrders = async () => {
    try {
      const response = await orderService.getOrders();
      const ordersData = response.data?.data || response.data || [];
      setAllOrders(ordersData);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setAllOrders([]);
    }
  };

  const fetchTables = async () => {
    try {
      // Saat edit mode, fetch all tables. Saat create, hanya available
      const params = order ? {} : { status: "available" };
      const response = await tableService.getTables(params);
      setTables(response.data || []);
    } catch (error) {
      console.error("Error fetching tables:", error);
    }
  };

  const fetchMenus = async () => {
    try {
      const response = await menuService.getMenus({ is_available: true });
      setMenus(response.data || []);
    } catch (error) {
      console.error("Error fetching menus:", error);
    }
  };

  const hasActiveOrder = (tableId) => {
    // Cek apakah table memiliki order dengan status open atau preparing
    // Dengan struktur order_sessions, check table_id dari order_session
    return allOrders.some(
      order => {
        const orderTableId = order.order_session?.table_id || order.table_id;
        return orderTableId === parseInt(tableId) && 
          (order.status === 'open' || order.status === 'preparing');
      }
    );
  };

  const handleAddItem = () => {
    if (!selectedMenu || quantity < 1) {
      toast.error("Pilih menu dan masukkan jumlah yang valid");
      return;
    }

    const menu = menus.find((m) => m.id === parseInt(selectedMenu));
    if (!menu) return;

    const existingItemIndex = formData.items.findIndex(
      (item) => item.menu_id === menu.id,
    );

    if (existingItemIndex >= 0) {
      const updatedItems = [...formData.items];
      updatedItems[existingItemIndex].quantity += quantity;
      updatedItems[existingItemIndex].subtotal =
        updatedItems[existingItemIndex].quantity * parseFloat(updatedItems[existingItemIndex].price);
      setFormData({ ...formData, items: updatedItems });
    } else {
      const newItem = {
        menu_id: menu.id,
        menu_name: menu.name,
        quantity: quantity,
        price: parseFloat(menu.price),
        subtotal: quantity * parseFloat(menu.price),
      };
      setFormData({ ...formData, items: [...formData.items, newItem] });
    }

    setSelectedMenu("");
    setQuantity(1);
  };

  const handleRemoveItem = (index) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: updatedItems });
  };

  const handleQuantityChange = (index, change) => {
    const updatedItems = [...formData.items];
    const newQuantity = updatedItems[index].quantity + change;

    if (newQuantity < 1) return;

    updatedItems[index].quantity = newQuantity;
    updatedItems[index].subtotal = newQuantity * parseFloat(updatedItems[index].price);
    setFormData({ ...formData, items: updatedItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.table_id) {
      toast.error("Pilih meja terlebih dahulu");
      return;
    }

    // Validasi table tidak punya order aktif (hanya untuk create order baru)
    if (!order?.id && hasActiveOrder(formData.table_id)) {
      toast.error("Meja ini masih memiliki order aktif (Open/Preparing). Tunggu hingga order selesai diproses.");
      return;
    }

    if (!formData.customer_name.trim()) {
      toast.error("Masukkan nama customer");
      return;
    }

    if (formData.items.length === 0) {
      toast.error("Tambahkan minimal satu item menu");
      return;
    }

    setLoading(true);
    try {
      if (order?.id) {
        // Mode edit: cari items yang baru ditambahkan
        const existingItemIds = (orderDetail?.items || []).map(item => item.menu_id);
        const newItems = formData.items.filter(item => !existingItemIds.includes(item.menu_id));
        
        // Cek juga items yang quantity-nya bertambah
        const updatedItems = formData.items.filter(item => {
          const existing = orderDetail?.items?.find(i => i.menu_id === item.menu_id);
          return existing && item.quantity > existing.quantity;
        });
        
        // Kirim setiap item baru satu per satu
        for (const item of newItems) {
          await orderService.addOrderItems(order.id, {
            menu_id: item.menu_id,
            quantity: item.quantity,
          });
        }
        
        // Kirim update untuk items yang quantity-nya bertambah (kirim selisihnya)
        for (const item of updatedItems) {
          const existing = orderDetail?.items?.find(i => i.menu_id === item.menu_id);
          const additionalQty = item.quantity - existing.quantity;
          await orderService.addOrderItems(order.id, {
            menu_id: item.menu_id,
            quantity: additionalQty,
          });
        }
        
        toast.success("Item berhasil ditambahkan ke order");
      } else {
        // Mode create: kirim semua data order
        const payload = {
          table_id: formData.table_id,
          customer_name: formData.customer_name,
          items: formData.items.map((item) => ({
            menu_id: item.menu_id,
            quantity: item.quantity,
            price: item.price,
          })),
          total_amount: calculateTotal(),
        };
        await orderService.createOrder(payload);
        toast.success("Order berhasil ditambahkan");
      }
      onClose(true);
    } catch (error) {
      toast.error(order ? "Gagal mengupdate order" : "Gagal menambahkan order");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          {order?.id ? "Edit Order" : order?.prefilledTableId ? "Order Baru - Meja yang Sama" : "Tambah Order Baru"}
        </Typography>
        <IconButton onClick={() => onClose(false)} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            {order?.id && orderDetail && (
              <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Informasi Order
                </Typography>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Nomor Order:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {orderDetail.order_number}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Status:
                    </Typography>
                    <Chip 
                      label={orderDetail.status?.toUpperCase()} 
                      size="small" 
                      color={orderDetail.status === 'open' ? 'warning' : 'info'}
                    />
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Nomor Meja:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {orderDetail.table?.table_number || 'N/A'}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Pelayan:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {orderDetail.waiter?.name || 'N/A'}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Dibuat:
                    </Typography>
                    <Typography variant="body2">
                      {new Date(orderDetail.opened_at).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </Typography>
                  </Stack>
                  <Divider sx={{ my: 1 }} />
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Subtotal:
                    </Typography>
                    <Typography variant="body2" fontWeight="600">
                      {formatRupiah(orderDetail.subtotal)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Pajak (10%):
                    </Typography>
                    <Typography variant="body2">
                      {formatRupiah(orderDetail.tax)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Total:
                    </Typography>
                    <Typography variant="body2" fontWeight="bold" color="primary.main">
                      {formatRupiah(orderDetail.total)}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            )}

            <TextField
              select
              label="Pilih Meja"
              value={formData.table_id}
              onChange={(e) => {
                console.log("Table changed:", e.target.value);
                setFormData({ ...formData, table_id: e.target.value });
              }}
              fullWidth
              required
              disabled={!!order?.id || !!order?.prefilledTableId}
              InputProps={{
                readOnly: !!order?.id || !!order?.prefilledTableId
              }}
              helperText={
                order?.prefilledTableId 
                  ? "Meja sudah dipilih untuk order baru di meja yang sama" 
                  : (order?.id 
                    ? "Tidak bisa ubah meja saat edit" 
                    : (!order?.id && formData.table_id && hasActiveOrder(formData.table_id) 
                      ? "⚠️ Meja ini masih memiliki order aktif" 
                      : ""))
              }
              error={!order?.id && formData.table_id && hasActiveOrder(formData.table_id)}
            >
              {tables.map((table) => {
                const isActive = !order?.id && hasActiveOrder(table.id);
                console.log("Table option:", { tableId: table.id, tableNumber: table.table_number, formDataTableId: formData.table_id });
                return (
                  <MenuItem 
                    key={table.id} 
                    value={table.id}
                    sx={{ 
                      color: isActive ? 'error.main' : 'inherit',
                      fontWeight: isActive ? 'bold' : 'normal'
                    }}
                  >
                    Meja {table.table_number} - Kapasitas {table.capacity} kursi
                    {isActive && ' (Order Aktif)'}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField
              label="Nama Customer"
              value={formData.customer_name}
              onChange={(e) =>
                setFormData({ ...formData, customer_name: e.target.value })
              }
              fullWidth
              required
              placeholder="Masukkan nama customer"
              disabled={!!order?.id || !!order?.prefilledCustomerName}
              InputProps={{
                readOnly: !!order?.id || !!order?.prefilledCustomerName
              }}
              helperText={
                order?.id 
                  ? "Tidak bisa ubah nama customer saat edit" 
                  : order?.prefilledCustomerName 
                    ? "Customer yang sama dengan order sebelumnya"
                    : ""
              }
            />

            <Divider />

            <Box>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Tambah Item Menu
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                  select
                  label="Pilih Menu"
                  value={selectedMenu}
                  onChange={(e) => setSelectedMenu(e.target.value)}
                  sx={{ flex: 1 }}
                  size="small"
                >
                  {menus.map((menu) => (
                    <MenuItem key={menu.id} value={menu.id}>
                      {menu.name} - {formatRupiah(menu.price)}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  type="number"
                  label="Jumlah"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  inputProps={{ min: 1 }}
                  sx={{ width: 100 }}
                  size="small"
                />
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleAddItem}
                  sx={{ textTransform: "none" }}
                >
                  Tambah
                </Button>
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Daftar Pesanan
              </Typography>
              {formData.items.length === 0 ? (
                <Paper sx={{ p: 3, textAlign: "center", bgcolor: "grey.50" }}>
                  <Typography color="text.secondary">
                    Belum ada item yang ditambahkan
                  </Typography>
                </Paper>
              ) : (
                <Stack spacing={1}>
                  {formData.items.map((item, index) => (
                    <Paper key={index} sx={{ p: 2 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight="600">
                            {item.menu_name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatRupiah(item.price)} x{" "}
                            {item.quantity}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {!order && (
                            <IconButton
                              size="small"
                              onClick={() => handleQuantityChange(index, -1)}
                              disabled={item.quantity <= 1}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                          )}
                          <Chip label={item.quantity} size="small" />
                          <IconButton
                            size="small"
                            onClick={() => handleQuantityChange(index, 1)}
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>
                          <Typography
                            fontWeight="bold"
                            sx={{ minWidth: 100, textAlign: "right" }}
                          >
                            {formatRupiah(item.subtotal)}
                          </Typography>
                          {!order && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveItem(index)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>

            {formData.items.length > 0 && (
              <Paper sx={{ p: 2, bgcolor: "primary.main", color: "white" }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="h6" fontWeight="bold">
                    Total
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {formatRupiah(calculateTotal())}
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
            disabled={loading}
            sx={{ textTransform: "none", px: 4 }}
          >
            {loading ? "Menyimpan..." : order ? "Update Order" : "Buat Order"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default OrderDialog;
