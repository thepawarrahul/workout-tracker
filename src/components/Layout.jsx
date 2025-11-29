import React from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Container,
    BottomNavigation,
    BottomNavigationAction,
    Paper,
    useTheme as useMuiTheme
} from '@mui/material';
import {
    Home as HomeIcon,
    AddCircle as AddIcon,
    CalendarMonth as CalendarIcon,
    LightMode as SunIcon,
    DarkMode as MoonIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
    const { mode, toggleTheme } = useTheme();
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const muiTheme = useMuiTheme();

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };

    // Map path to bottom nav value
    const getNavValue = () => {
        if (location.pathname === '/') return 0;
        if (location.pathname === '/log') return 1;
        if (location.pathname === '/workouts') return 2;
        return 0;
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* Top Header */}
            <AppBar position="sticky" color="inherit" elevation={0}>
                <Toolbar>
                    <Typography
                        variant="h6"
                        component="div"
                        sx={{
                            flexGrow: 1,
                            fontWeight: 800,
                            background: `linear-gradient(45deg, ${muiTheme.palette.primary.main}, ${muiTheme.palette.primary.light})`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}
                    >
                        FitTrack
                    </Typography>

                    <IconButton onClick={toggleTheme} color="inherit">
                        {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
                    </IconButton>

                    <IconButton onClick={handleLogout} color="error">
                        <LogoutIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            {/* Main Content */}
            <Container component="main" maxWidth="md" sx={{ flexGrow: 1, pb: 10, pt: 2 }}>
                <Outlet />
            </Container>

            {/* Bottom Navigation (Mobile First) */}
            <Paper
                sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000 }}
                elevation={3}
            >
                <BottomNavigation
                    showLabels
                    value={getNavValue()}
                    onChange={(_, newValue) => {
                        if (newValue === 0) navigate('/');
                        if (newValue === 1) navigate('/log');
                        if (newValue === 2) navigate('/workouts');
                    }}
                >
                    <BottomNavigationAction label="Home" icon={<HomeIcon />} />
                    <BottomNavigationAction label="Log" icon={<AddIcon />} />
                    <BottomNavigationAction label="Plan" icon={<CalendarIcon />} />
                </BottomNavigation>
            </Paper>
        </Box>
    );
};

export default Layout;
