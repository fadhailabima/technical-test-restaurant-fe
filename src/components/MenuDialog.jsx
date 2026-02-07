import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
} from "@mui/material";
import { toast } from "react-hot-toast";
import { menuService } from "../services/menuService";

const MenuDialog = ({ open, menu, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "makanan",
    is_available: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (menu) {
      setFormData({
        name: menu.name || "",
        description: menu.description || "",
        price: menu.price || "",
        category: menu.category || "makanan",
        is_available:
          menu.is_available !== undefined ? menu.is_available : true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        price: "",
        category: "makanan",
        is_available: true,
      });
    }
  }, [menu, open]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("category", formData.category);
      data.append("is_available", formData.is_available ? 1 : 0);

      if (menu) {
        data.append("_method", "PUT");
        await menuService.updateMenu(menu.id, data);
        toast.success("Menu berhasil diperbarui");
      } else {
        await menuService.createMenu(data);
        toast.success("Menu berhasil ditambahkan");
      }

      onClose(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Terjadi kesalahan");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{menu ? "Edit Menu" : "Tambah Menu Baru"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Nama Menu"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Deskripsi"
              name="description"
              value={formData.description}
              onChange={handleChange}
              multiline
              rows={3}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Harga"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              select
              label="Kategori"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            >
              <MenuItem value="makanan">Makanan</MenuItem>
              <MenuItem value="minuman">Minuman</MenuItem>
              <MenuItem value="snack">Snack</MenuItem>
              <MenuItem value="dessert">Dessert</MenuItem>
            </TextField>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_available}
                  onChange={handleChange}
                  name="is_available"
                />
              }
              label="Tersedia"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => onClose(false)} disabled={loading}>
            Batal
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default MenuDialog;
