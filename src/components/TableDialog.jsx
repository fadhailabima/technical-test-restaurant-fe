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
} from "@mui/material";
import { toast } from "react-hot-toast";
import { tableService } from "../services/tableService";

const TableDialog = ({ open, table, onClose }) => {
  const [formData, setFormData] = useState({
    table_number: "",
    capacity: "",
    status: "available",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (table) {
      setFormData({
        table_number: table.table_number || "",
        capacity: table.capacity || "",
        status: table.status || "available",
      });
    } else {
      setFormData({
        table_number: "",
        capacity: "",
        status: "available",
      });
    }
  }, [table, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (table) {
        await tableService.updateTable(table.id, formData);
        toast.success("Meja berhasil diperbarui");
      } else {
        await tableService.createTable(formData);
        toast.success("Meja berhasil ditambahkan");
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
        <DialogTitle>{table ? "Edit Meja" : "Tambah Meja Baru"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Nomor Meja"
              name="table_number"
              value={formData.table_number}
              onChange={handleChange}
              required
              placeholder="Contoh: T1, T2, A1"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Kapasitas Kursi"
              name="capacity"
              type="number"
              value={formData.capacity}
              onChange={handleChange}
              required
              inputProps={{ min: 1 }}
              sx={{ mb: 2 }}
            />
            {table && (
              <TextField
                fullWidth
                select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <MenuItem value="available">Tersedia</MenuItem>
                <MenuItem value="occupied">Terisi</MenuItem>
                <MenuItem value="reserved">Dipesan</MenuItem>
              </TextField>
            )}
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

export default TableDialog;
