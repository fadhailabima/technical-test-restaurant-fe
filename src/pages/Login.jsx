import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Card,
  CardContent,
  Chip,
  Stack,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Restaurant as RestaurantIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  AccountCircle as AccountIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import MinimumScreenSize from "../components/MinimumScreenSize";

const Login = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDemoClick = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setShowPassword(true);
    setTimeout(() => setShowPassword(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate("/");
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  if (isSmallScreen) {
    return <MinimumScreenSize />;
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Container maxWidth="md">
        <Paper
          elevation={10}
          sx={{
            padding: { xs: 2.5, sm: 3 },
            borderRadius: 3,
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(10px)",
          }}
        >
          <Box sx={{ textAlign: "center", mb: 2.5 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                mb: 1.5,
              }}
            >
              <RestaurantIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
            <Typography
              component="h1"
              variant="h5"
              fontWeight="bold"
              color="primary"
            >
              Restaurant POS
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Masuk untuk mengelola restoran Anda
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
            {/* Form Login */}
            <Box sx={{ flex: 1 }}>
              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit}>
                <TextField
                  margin="dense"
                  required
                  fullWidth
                  id="email"
                  label="Email"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  size="small"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ 
                    mb: 1.5,
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s',
                      '&:hover': {
                        boxShadow: '0 2px 8px rgba(102, 126, 234, 0.15)',
                      },
                      '&.Mui-focused': {
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.25)',
                      }
                    }
                  }}
                />
                <TextField
                  margin="dense"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                  size="small"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s',
                      '&:hover': {
                        boxShadow: '0 2px 8px rgba(102, 126, 234, 0.15)',
                      },
                      '&.Mui-focused': {
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.25)',
                      }
                    }
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  sx={{
                    mt: 2.5,
                    py: 1.2,
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "1rem",
                    fontWeight: "bold",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #5568d3 0%, #6a4190 100%)",
                      boxShadow: "0 6px 20px rgba(102, 126, 234, 0.6)",
                      transform: 'translateY(-2px)',
                    },
                    "&:active": {
                      transform: 'translateY(0px)',
                    }
                  }}
                >
                  {loading ? "Memproses..." : "Masuk"}
                </Button>
              </Box>
            </Box>

            {/* Akun Demo */}
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                <InfoIcon fontSize="small" color="primary" />
                <Typography variant="body2" fontWeight="600" color="primary">
                  Akun Demo
                </Typography>
              </Stack>
              
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  bgcolor: "rgba(102, 126, 234, 0.04)",
                  borderColor: "rgba(102, 126, 234, 0.2)",
                }}
              >
                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Stack spacing={1}>
                    <Box
                      onClick={() => handleDemoClick('pelayan1@restaurant.com', 'password')}
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'rgba(102, 126, 234, 0.08)',
                          transform: 'translateX(4px)',
                        }
                      }}
                    >
                      <Chip
                        label="PELAYAN 1"
                        size="small"
                        sx={{
                          bgcolor: "primary.main",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.65rem",
                          height: 20,
                          mb: 0.5,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        pelayan1@restaurant.com
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        password: <strong>password</strong>
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 0.3 }} />

                    <Box
                      onClick={() => handleDemoClick('pelayan2@restaurant.com', 'password')}
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'rgba(102, 126, 234, 0.08)',
                          transform: 'translateX(4px)',
                        }
                      }}
                    >
                      <Chip
                        label="PELAYAN 2"
                        size="small"
                        sx={{
                          bgcolor: "primary.main",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.65rem",
                          height: 20,
                          mb: 0.5,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        pelayan2@restaurant.com
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        password: <strong>password</strong>
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 0.3 }} />

                    <Box
                      onClick={() => handleDemoClick('kasir1@restaurant.com', 'password')}
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'rgba(67, 160, 71, 0.08)',
                          transform: 'translateX(4px)',
                        }
                      }}
                    >
                      <Chip
                        label="KASIR 1"
                        size="small"
                        sx={{
                          bgcolor: "success.main",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.65rem",
                          height: 20,
                          mb: 0.5,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        kasir1@restaurant.com
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        password: <strong>password</strong>
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 0.3 }} />

                    <Box
                      onClick={() => handleDemoClick('kasir2@restaurant.com', 'password')}
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'rgba(67, 160, 71, 0.08)',
                          transform: 'translateX(4px)',
                        }
                      }}
                    >
                      <Chip
                        label="KASIR 2"
                        size="small"
                        sx={{
                          bgcolor: "success.main",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.65rem",
                          height: 20,
                          mb: 0.5,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        kasir2@restaurant.com
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        password: <strong>password</strong>
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
              <Typography 
                variant="caption" 
                color="text.secondary" 
                sx={{ 
                  display: 'block', 
                  mt: 1, 
                  textAlign: 'center',
                  fontStyle: 'italic' 
                }}
              >
                💡 Klik akun untuk mengisi form otomatis
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
