import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ViewModule as FloorPlanIcon,
  ViewList as ListViewIcon,
  EventSeat as SeatIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Block as BlockIcon,
} from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { tableService } from "../services/tableService";
import TableDialog from "../components/TableDialog";
import { useAuth } from "../contexts/AuthContext";

const Tables = () => {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [viewMode, setViewMode] = useState("floor"); // "floor" or "list"
  const [stats, setStats] = useState({
    available: 0,
    occupied: 0,
    reserved: 0,
    inactive: 0,
  });

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const response = await tableService.getTables();
      const tablesData = response.data || [];
      setTables(tablesData);
      
      // Calculate stats
      const newStats = {
        available: tablesData.filter(t => t.status === 'available').length,
        occupied: tablesData.filter(t => t.status === 'occupied').length,
        reserved: tablesData.filter(t => t.status === 'reserved').length,
        inactive: tablesData.filter(t => t.status === 'inactive').length,
      };
      setStats(newStats);
    } catch (error) {
      toast.error("Gagal memuat data meja");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedTable(null);
    setOpenDialog(true);
  };

  const handleEdit = (table) => {
    setSelectedTable(table);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus meja ini?")) return;

    try {
      await tableService.deleteTable(id);
      toast.success("Meja berhasil dihapus");
      fetchTables();
    } catch (error) {
      toast.error("Gagal menghapus meja");
      console.error(error);
    }
  };

  const handleDialogClose = (refresh) => {
    setOpenDialog(false);
    setSelectedTable(null);
    if (refresh) {
      fetchTables();
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      available: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      occupied: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      reserved: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      inactive: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    };
    return colors[status] || "#6c757d";
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      available: "success",
      occupied: "error",
      reserved: "info",
      inactive: "default",
    };
    return colors[status] || "default";
  };

  const getStatusLabel = (status) => {
    const labels = {
      available: "Available",
      occupied: "Occupied",
      reserved: "Reserved",
      inactive: "Inactive",
    };
    return labels[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      available: <CheckCircleIcon />,
      occupied: <CancelIcon />,
      reserved: <ScheduleIcon />,
      inactive: <BlockIcon />,
    };
    return icons[status] || <CheckCircleIcon />;
  };

  const getStatusLegendColor = (status) => {
    const colors = {
      available: "#667eea",
      occupied: "#f5576c",
      reserved: "#00f2fe",
      inactive: "#fed6e3",
    };
    return colors[status] || "#6c757d";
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
            Table Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Kelola meja restoran Anda
          </Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center">
          {user?.role !== 'Kasir' && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 3,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                "&:hover": {
                  background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                },
              }}
            >
              Add Table
            </Button>
          )}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
          >
            <ToggleButton value="floor">
              <FloorPlanIcon fontSize="small" sx={{ mr: 0.5 }} />
              Floor Plan
            </ToggleButton>
            <ToggleButton value="list">
              <ListViewIcon fontSize="small" sx={{ mr: 0.5 }} />
              List View
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      {/* Table Status Legend */}
      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="subtitle2" fontWeight="bold" color="text.primary" mb={2}>
          Status Legend
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box sx={{ width: 24, height: 24, bgcolor: getStatusLegendColor('available'), borderRadius: 1, boxShadow: 1 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">Available</Typography>
                <Typography variant="caption" color="text.secondary">{stats.available} tables</Typography>
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box sx={{ width: 24, height: 24, bgcolor: getStatusLegendColor('occupied'), borderRadius: 1, boxShadow: 1 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">Occupied</Typography>
                <Typography variant="caption" color="text.secondary">{stats.occupied} tables</Typography>
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box sx={{ width: 24, height: 24, bgcolor: getStatusLegendColor('reserved'), borderRadius: 1, boxShadow: 1 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">Reserved</Typography>
                <Typography variant="caption" color="text.secondary">{stats.reserved} tables</Typography>
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box sx={{ width: 24, height: 24, bgcolor: getStatusLegendColor('inactive'), borderRadius: 1, boxShadow: 1 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">Inactive</Typography>
                <Typography variant="caption" color="text.secondary">{stats.inactive} tables</Typography>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Floor Plan View */}
      {viewMode === "floor" && (
        <Grid container spacing={3}>
          {loading ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">Loading...</Typography>
              </Box>
            </Grid>
          ) : tables.length === 0 ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  Tidak ada data meja
                </Typography>
              </Box>
            </Grid>
          ) : (
            tables.map((table) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={table.id}>
                <Card
                  sx={{
                    background: getStatusColor(table.status),
                    color: "white",
                    cursor: user?.role !== 'Kasir' ? "pointer" : "default",
                    transition: "all 0.3s ease",
                    borderRadius: 3,
                    boxShadow: 3,
                    "&:hover": user?.role !== 'Kasir' ? {
                      transform: "translateY(-8px) scale(1.02)",
                      boxShadow: 6,
                    } : {},
                    height: "100%",
                    minHeight: 200,
                  }}
                  onClick={() => user?.role !== 'Kasir' && handleEdit(table)}
                >
                  <CardContent sx={{ textAlign: "center", p: 3, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="h3" fontWeight="bold" sx={{ mb: 0.5, textShadow: "2px 2px 4px rgba(0,0,0,0.3)" }}>
                        {table.table_number}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9, fontSize: "0.75rem" }}>
                        Table #{table.id}
                      </Typography>
                    </Box>
                    
                    <Divider sx={{ bgcolor: "rgba(255,255,255,0.3)", my: 1.5 }} />
                    
                    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ mb: 1 }}>
                      <SeatIcon sx={{ fontSize: 20 }} />
                      <Typography variant="h6" fontWeight="600">
                        {table.capacity}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        seats
                      </Typography>
                    </Stack>
                    
                    <Chip
                      icon={getStatusIcon(table.status)}
                      label={getStatusLabel(table.status)}
                      sx={{
                        bgcolor: "rgba(255,255,255,0.25)",
                        color: "white",
                        fontWeight: "bold",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(255,255,255,0.3)",
                        "& .MuiChip-icon": {
                          color: "white",
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* List View */}
      {viewMode === "list" && (
        <Grid container spacing={2}>
          {loading ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">Loading...</Typography>
              </Box>
            </Grid>
          ) : tables.length === 0 ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  Tidak ada data meja
                </Typography>
              </Box>
            </Grid>
          ) : (
            tables.map((table, index) => (
              <Grid item xs={12} key={table.id}>
                <Card
                  sx={{
                    transition: "all 0.2s",
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    "&:hover": {
                      boxShadow: 3,
                      borderColor: "primary.main",
                    },
                  }}
                >
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={1}>
                        <Typography variant="h6" color="text.secondary" fontWeight="600">
                          #{index + 1}
                        </Typography>
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 60,
                              height: 60,
                              borderRadius: 2,
                              background: getStatusColor(table.status),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontWeight: "bold",
                              fontSize: "1.5rem",
                              boxShadow: 2,
                            }}
                          >
                            {table.table_number}
                          </Box>
                          <Box>
                            <Typography variant="h6" fontWeight="700">
                              Meja {table.table_number}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Table #{table.id}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                      
                      <Grid item xs={6} sm={2}>
                        <Stack spacing={0.5}>
                          <Typography variant="caption" color="text.secondary">
                            Capacity
                          </Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <SeatIcon fontSize="small" color="action" />
                            <Typography variant="h6" fontWeight="600">
                              {table.capacity}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              seats
                            </Typography>
                          </Stack>
                        </Stack>
                      </Grid>
                      
                      <Grid item xs={6} sm={3}>
                        <Stack spacing={0.5}>
                          <Typography variant="caption" color="text.secondary">
                            Status
                          </Typography>
                          <Chip
                            icon={getStatusIcon(table.status)}
                            label={getStatusLabel(table.status)}
                            color={getStatusBadgeColor(table.status)}
                            sx={{ fontWeight: "bold", width: "fit-content" }}
                          />
                        </Stack>
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        {user?.role !== 'Kasir' ? (
                          <Stack direction="row" spacing={1} justifyContent={{ xs: "flex-start", sm: "flex-end" }}>
                            <Button
                              variant="outlined"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(table)}
                              sx={{ textTransform: "none", borderRadius: 2 }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              startIcon={<DeleteIcon />}
                              onClick={() => handleDelete(table.id)}
                              sx={{ textTransform: "none", borderRadius: 2 }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        ) : (
                          <Chip label="View Only" size="small" variant="outlined" />
                        )}
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      <TableDialog
        open={openDialog}
        table={selectedTable}
        onClose={handleDialogClose}
      />
    </Box>
  );
};

export default Tables;
