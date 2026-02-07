import { Box, Typography, Paper, Container } from "@mui/material";
import { Tablet as TabletIcon } from "@mui/icons-material";

const MinimumScreenSize = () => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        p: 3,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: 3,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
              }}
            >
              <TabletIcon sx={{ fontSize: 48 }} />
            </Box>
          </Box>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Ukuran Layar Terlalu Kecil
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Aplikasi Restaurant Management System ini dirancang untuk digunakan
            pada perangkat tablet atau lebih besar.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Silakan buka aplikasi ini menggunakan:
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" fontWeight="600" color="primary">
              • Tablet (iPad, Android Tablet)
            </Typography>
            <Typography variant="body2" fontWeight="600" color="primary">
              • Laptop atau Desktop
            </Typography>
          </Box>
          <Box
            sx={{
              mt: 3,
              p: 2,
              borderRadius: 2,
              bgcolor: "grey.100",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Lebar layar minimum: 768px
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default MinimumScreenSize;
