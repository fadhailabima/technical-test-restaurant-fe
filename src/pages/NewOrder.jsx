import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Button,
  Stack,
  Divider,
  IconButton,
  MenuItem,
} from "@mui/material";
import {
  Search as SearchIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ArrowBack as BackIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { menuService } from "../services/menuService";
import { orderService } from "../services/orderService";
import { tableService } from "../services/tableService";

const formatRupiah = (price) => {
  return `Rp ${parseFloat(price || 0).toLocaleString("id-ID")}`;
};

const NewOrder = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  
  const [menus, setMenus] = useState([]);
  const [tables, setTables] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [selectedTable, setSelectedTable] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [orderItems, setOrderItems] = useState([]);
  const [orderTableInfo, setOrderTableInfo] = useState(null); // Store table info from order

  useEffect(() => {
    fetchMenus();
    fetchTables();
    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId]);

  useEffect(() => {
    if (menus.length > 0) {
      const uniqueCategories = [...new Set(menus.map(m => m.category))].filter(Boolean);
      setCategories(uniqueCategories);
    }
  }, [menus]);

  const fetchMenus = async () => {
    try {
      const response = await menuService.getMenus({ is_available: true });
      setMenus(response.data || []);
    } catch (error) {
      console.error("Error fetching menus:", error);
    }
  };

  const fetchTables = async () => {
    try {
      // In edit mode, fetch all tables. In create mode, only available
      const params = orderId ? {} : { status: "available" };
      const response = await tableService.getTables(params);
      setTables(response.data || []);
    } catch (error) {
      console.error("Error fetching tables:", error);
    }
  };

  const fetchOrderDetail = async () => {
    setLoading(true);
    try {
      const response = await orderService.getOrderById(orderId);
      const orderData = response.data?.data || response.data;
      
      setSelectedTable(orderData.order_session?.table_id || orderData.table_id || "");
      setCustomerName(orderData.order_session?.customer_name || orderData.customer_name || "");
      
      // Store table info from order
      if (orderData.order_session?.table) {
        setOrderTableInfo(orderData.order_session.table);
      }
      
      const mappedItems = (orderData.items || []).map(item => ({
        menu_id: item.menu_id,
        name: item.menu?.name || item.menu_name,
        price: parseFloat(item.price || 0),
        quantity: item.quantity,
      }));
      
      setOrderItems(mappedItems);
    } catch (error) {
      console.error("Error fetching order detail:", error);
      toast.error("Gagal memuat detail order");
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = (menu) => {
    const existingItem = orderItems.find(item => item.menu_id === menu.id);
    
    if (existingItem) {
      setOrderItems(orderItems.map(item =>
        item.menu_id === menu.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setOrderItems([...orderItems, {
        menu_id: menu.id,
        name: menu.name,
        price: parseFloat(menu.price),
        quantity: 1,
      }]);
    }
  };

  const handleQuantityChange = (menuId, change) => {
    setOrderItems(orderItems.map(item => {
      if (item.menu_id === menuId) {
        const newQuantity = item.quantity + change;
        return { ...item, quantity: Math.max(1, newQuantity) };
      }
      return item;
    }));
  };

  const handleRemoveItem = (menuId) => {
    setOrderItems(orderItems.filter(item => item.menu_id !== menuId));
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleSubmit = async () => {
    if (!selectedTable || !customerName.trim()) {
      toast.error("Pilih meja dan masukkan nama customer");
      return;
    }

    if (orderItems.length === 0) {
      toast.error("Tambahkan minimal satu item");
      return;
    }

    setLoading(true);
    try {
      if (orderId) {
        // Edit mode: add new items to existing order
        for (const item of orderItems) {
          await orderService.addOrderItems(orderId, {
            menu_id: item.menu_id,
            quantity: item.quantity,
            price: item.price,
          });
        }
        toast.success("Item berhasil ditambahkan ke order");
      } else {
        // Create mode: create new order with all items
        const orderData = {
          table_id: selectedTable,
          customer_name: customerName,
          items: orderItems.map(item => ({
            menu_id: item.menu_id,
            quantity: item.quantity,
            price: item.price,
          })),
        };
        await orderService.createOrder(orderData);
        toast.success("Order berhasil dibuat");
      }
      
      navigate("/orders");
    } catch (error) {
      console.error("Error saving order:", error);
      toast.error(error.response?.data?.message || "Gagal menyimpan order");
    } finally {
      setLoading(false);
    }
  };

  const filteredMenus = menus.filter(menu => {
    const matchesCategory = selectedCategory === "all" || menu.category === selectedCategory;
    const matchesSearch = menu.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh", bgcolor: "background.default", overflow: "hidden" }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, boxShadow: 1, zIndex: 10, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconButton
            onClick={() => navigate("/orders")}
            sx={{
              bgcolor: "primary.light",
              color: "white",
              "&:hover": { bgcolor: "primary.main" },
            }}
          >
            <BackIcon />
          </IconButton>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              {orderId ? "Edit Order" : "New Order"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        {/* Left - Menu Items */}
        <Box sx={{ width: "60%", display: "flex", flexDirection: "column", borderRight: "1px solid", borderColor: "divider" }}>
          <Box sx={{ p: 2, display: "flex", flexDirection: "column", height: "100%", bgcolor: "white" }}>
            {/* Tabs */}
            <Tabs
              value={selectedCategory}
              onChange={(e, val) => setSelectedCategory(val)}
              sx={{
                mb: 2,
                borderBottom: 1,
                borderColor: "divider",
                minHeight: 40,
                "& .MuiTab-root": {
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  minHeight: 40,
                  py: 1,
                },
                "& .Mui-selected": {
                  color: "primary.main",
                },
              }}
            >
              <Tab label="Semua" value="all" />
              {categories.map(cat => (
                <Tab key={cat} label={cat} value={cat} />
              ))}
            </Tabs>

            {/* Search */}
            <TextField
              fullWidth
              size="small"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />

            {/* Menu List */}
            <Box sx={{ flexGrow: 1, overflow: "auto" }}>
              <Stack spacing={1}>
                {filteredMenus.map(menu => (
                  <Paper
                    key={menu.id}
                    sx={{
                      p: 1.5,
                      cursor: "pointer",
                      transition: "all 0.2s",
                      "&:hover": {
                        bgcolor: "primary.lighter",
                        boxShadow: 1,
                      },
                    }}
                    onClick={() => handleAddItem(menu)}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
                      <Box flex={1}>
                        <Typography variant="body2" fontWeight="700" gutterBottom>
                          {menu.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {menu.description}
                        </Typography>
                        <Typography variant="body2" color="primary" fontWeight="700" mt={0.5}>
                          {formatRupiah(menu.price)}
                        </Typography>
                      </Box>
                      <IconButton
                        color="primary"
                        size="small"
                        sx={{
                          bgcolor: "primary.main",
                          color: "white",
                          "&:hover": { bgcolor: "primary.dark" },
                          width: 36,
                          height: 36,
                        }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Box>
          </Box>
        </Box>

        {/* Right - Current Order */}
        <Box sx={{ width: "40%", display: "flex", flexDirection: "column", bgcolor: "grey.50", minHeight: 0 }}>
          <Box sx={{ p: 2, display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
            <Typography variant="h6" fontWeight="bold" mb={1.5} sx={{ flexShrink: 0 }}>
              Current Order
            </Typography>

            {/* Table & Customer */}
            <Box sx={{ flexShrink: 0, mb: 1.5 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Meja"
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                disabled={!!orderId}
                sx={{ mb: 1 }}
              >
                {tables.map(table => (
                  <MenuItem key={table.id} value={table.id}>
                    Meja {table.table_number}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                label="Nama Customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={!!orderId}
              />

              <Divider sx={{ mt: 1.5 }} />
            </Box>

            {/* Items List - Scrollable */}
            <Box sx={{ flexGrow: 1, flexShrink: 1, overflow: "auto", minHeight: 0, mb: 1.5 }}>
              {orderItems.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Belum ada item
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1}>
                  {orderItems.map((item, idx) => (
                    <Paper key={idx} elevation={0} sx={{ p: 1.5, bgcolor: "white", border: "1px solid", borderColor: "divider" }}>
                      <Stack direction="row" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" fontWeight="700">
                          {item.name}
                        </Typography>
                        {!orderId && (
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveItem(item.menu_id)}
                            sx={{ p: 0.5 }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          {!orderId && (
                            <IconButton
                              size="small"
                              onClick={() => handleQuantityChange(item.menu_id, -1)}
                              sx={{ bgcolor: "grey.100", boxShadow: 0, p: 0.5 }}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                          )}
                          <Typography variant="body2" fontWeight="700" sx={{ minWidth: 30, textAlign: "center" }}>
                            {item.quantity}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleQuantityChange(item.menu_id, 1)}
                            sx={{ bgcolor: "grey.100", boxShadow: 0, p: 0.5 }}
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                        <Typography variant="body2" fontWeight="700" color="primary">
                          {formatRupiah(item.price * item.quantity)}
                        </Typography>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>

            {/* Total & Submit - Always Visible */}
            <Box sx={{ flexShrink: 0, borderTop: "2px solid", borderColor: "divider", pt: 1.5 }}>
              <Stack direction="row" justifyContent="space-between" mb={1.5}>
                <Typography variant="body1" fontWeight="bold">
                  Total:
                </Typography>
                <Typography variant="h5" fontWeight="bold" color="primary">
                  {formatRupiah(calculateTotal())}
                </Typography>
              </Stack>

              {/* Submit Button */}
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<SendIcon />}
                onClick={handleSubmit}
                disabled={loading || orderItems.length === 0}
                sx={{
                  py: 1.5,
                  fontSize: "0.95rem",
                  fontWeight: "bold",
                  textTransform: "none",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                    boxShadow: 3,
                  },
                  "&:disabled": {
                    background: "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)",
                  },
                }}
              >
                Send to Kitchen
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default NewOrder;
