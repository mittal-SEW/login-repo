'use client';

import { useState } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Button, 
  Divider, 
  Link,
  ThemeProvider,
  createTheme,
  Alert
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

// Create a theme that mimics the utility-api-project
const theme = createTheme({
  palette: {
    primary: {
      main: '#0056b3',
      light: '#4dabf5',
      dark: '#002f6c',
    },
    background: {
      default: '#f4f7f6',
      paper: '#ffffff',
    },
    text: {
      primary: '#1d1d1f',
      secondary: '#6e6e73',
    },
    error: {
      main: '#dc3545',
    }
  },
  typography: {
    fontFamily: 'var(--font-montserrat), sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
          border: '1px solid #e0e0e0',
          borderRadius: 16,
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          }
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          padding: '10px 0',
          fontSize: '1rem',
          borderRadius: 8,
        }
      }
    }
  }
});

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Use the environment variable for API base URL
      const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://pveszw.mockapi.dog';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Send success message to parent iframe
      window.parent.postMessage({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: data.user,
          token: data.accessToken || data.token,
          refreshToken: data.refreshToken
        }
      }, '*');

    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleStartService = () => {
    window.parent.postMessage({ type: 'NAVIGATE', path: '/start-service' }, '*');
  };

  return (
    <ThemeProvider theme={theme}>
      <Box 
        sx={{ 
          width: '100%', 
          maxWidth: 420, 
          margin: '0 auto',
          position: 'relative' 
        }}
      >
        <Card>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                component="h1" 
                color="primary.dark" 
                sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.5px' }}
              >
                Smart CX
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in to manage your account
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  fullWidth
                  variant="outlined"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                
                <TextField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  fullWidth
                  variant="outlined"
                  slotProps={{ inputLabel: { shrink: true } }}
                />

                {error && (
                  <Alert severity="error" sx={{ mt: 1, borderRadius: 2 }}>
                    {error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loading}
                  endIcon={<LockOutlinedIcon />}
                  sx={{ mt: 1, height: 48 }}
                  disableElevation
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </Box>
            </form>

            <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Moving into a new home?
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                onClick={handleStartService}
                sx={{ height: 42 }}
              >
                Start Service Here
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </ThemeProvider>
  );
}
