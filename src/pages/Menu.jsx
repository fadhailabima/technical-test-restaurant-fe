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
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Stack,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { menuService } from "../services/menuService";
import MenuDialog from "../components/MenuDialog";
import { useAuth } from "../contexts/AuthContext";

const Menu = () => {
  const { user } = useAuth();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const categories = [
    { value: "all", label: "Semua" },
    { value: "makanan", label: "Makanan" },
    { value: "minuman", label: "Minuman" },
    { value: "snack", label: "Snack" },
    { value: "dessert", label: "Dessert" },
  ];

  useEffect(() => {
    fetchMenus();
  }, [search, categoryFilter]);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (categoryFilter && categoryFilter !== "all")
        params.category = categoryFilter;

      const response = await menuService.getMenus(params);
      setMenus(response.data || []);
    } catch (error) {
      toast.error("Gagal memuat data menu");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedMenu(null);
    setOpenDialog(true);
  };

  const handleEdit = (menu) => {
    setSelectedMenu(menu);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus menu ini?")) return;

    try {
      await menuService.deleteMenu(id);
      toast.success("Menu berhasil dihapus");
      fetchMenus();
    } catch (error) {
      toast.error("Gagal menghapus menu");
      console.error(error);
    }
  };

  const handleDialogClose = (refresh) => {
    setOpenDialog(false);
    setSelectedMenu(null);
    if (refresh) {
      fetchMenus();
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(price || 0));
  };

  const getCategoryColor = (category) => {
    const colors = {
      makanan: "primary",
      minuman: "info",
      snack: "warning",
      dessert: "secondary",
    };
    return colors[category] || "default";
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
            Menu Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Kelola menu restoran Anda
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
            }}
          >
            Tambah Menu
          </Button>
        )}
      </Stack>

      <Paper sx={{ mb: 3, borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ p: 3, pb: 0 }}>
          <TextField
            fullWidth
            placeholder="Cari nama menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
        </Box>

        <Tabs
          value={categoryFilter}
          onChange={(e, newValue) => setCategoryFilter(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          {categories.map((category) => (
            <Tab
              key={category.value}
              value={category.value}
              label={category.label}
              sx={{
                textTransform: "none",
                fontSize: "0.95rem",
                fontWeight:
                  categoryFilter === category.value ? "bold" : "normal",
                minWidth: "auto",
                px: 3,
              }}
            />
          ))}
        </Tabs>
      </Paper>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
          boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
          overflowX: "auto",
        }}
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
              <TableCell width="70">No</TableCell>
              <TableCell>Nama Menu</TableCell>
              <TableCell width="140">Kategori</TableCell>
              <TableCell align="right" width="150">
                Harga
              </TableCell>
              <TableCell align="center" width="140">
                Status
              </TableCell>
              <TableCell align="center" width="140">
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                  <Typography>Loading...</Typography>
                </TableCell>
              </TableRow>
            ) : menus.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Tidak ada data menu
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Klik tombol "Tambah Menu" untuk menambahkan menu baru
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              menus.map((menu, index) => (
                <TableRow
                  key={menu.id}
                  hover
                  sx={{
                    "&:last-child td": { border: 0 },
                    transition: "background-color 0.2s",
                  }}
                >
                  <TableCell>
                    <Typography
                      variant="body2"
                      fontWeight="500"
                      color="text.secondary"
                    >
                      {index + 1}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1" fontWeight="600" gutterBottom>
                      {menu.name}
                    </Typography>
                    {menu.description && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block" }}
                      >
                        {menu.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={menu.category.toUpperCase()}
                      color={getCategoryColor(menu.category)}
                      size="small"
                      sx={{ fontWeight: "bold" }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body1"
                      fontWeight="700"
                      color="primary.main"
                    >
                      {formatPrice(menu.price)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={menu.is_available ? "Tersedia" : "Habis"}
                      color={menu.is_available ? "success" : "error"}
                      size="small"
                      sx={{
                        fontWeight: "bold",
                        minWidth: 90,
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    {user?.role !== 'Kasir' ? (
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleEdit(menu)}
                          sx={{
                            "&:hover": {
                              bgcolor: "primary.light",
                              color: "white",
                            },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(menu.id)}
                          sx={{
                            "&:hover": {
                              bgcolor: "error.light",
                              color: "white",
                            },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    ) : (
                      <Chip label="View Only" size="small" variant="outlined" />
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <MenuDialog
        open={openDialog}
        menu={selectedMenu}
        onClose={handleDialogClose}
      />
    </Box>
  );
};

export default Menu;
