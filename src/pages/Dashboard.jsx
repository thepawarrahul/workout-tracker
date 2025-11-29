import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Bar, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Stack,
    useTheme
} from '@mui/material';
import {
    TrendingUp as TrendingUpIcon,
    Timeline as ActivityIcon,
    CalendarMonth as CalendarIcon,
    CheckCircle as CheckCircleIcon,
    ShowChart as GraphIcon
} from '@mui/icons-material';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const Dashboard = () => {
    const { user } = useAuth();
    const { logs } = useData();
    const theme = useTheme();

    // Calculate stats
    const stats = useMemo(() => {
        const totalWorkouts = logs.length;
        const thisWeek = logs.filter(l => {
            const date = new Date(l.date);
            const now = new Date();
            const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
            return date > oneWeekAgo;
        }).length;

        return { totalWorkouts, thisWeek };
    }, [logs]);

    // Consistency Chart Data
    const consistencyData = useMemo(() => {
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toLocaleDateString('en-US', { weekday: 'short' });
        });

        const data = last7Days.map(day => {
            return logs.filter(l =>
                new Date(l.date).toLocaleDateString('en-US', { weekday: 'short' }) === day
            ).length;
        });

        return {
            labels: last7Days,
            datasets: [
                {
                    label: 'Workouts',
                    data: data,
                    backgroundColor: theme.palette.primary.main,
                    borderColor: theme.palette.primary.main,
                    borderWidth: 1,
                    borderRadius: 4,
                },
            ],
        };
    }, [logs, theme]);

    // Progression Chart Data (Volume Load)
    const progressionData = useMemo(() => {
        // Group logs by workout name
        const workoutsByName = {};
        logs.forEach(log => {
            if (!workoutsByName[log.workoutName]) {
                workoutsByName[log.workoutName] = [];
            }

            // Calculate total volume (Weight * Reps)
            const volume = log.exercises.reduce((acc, ex) => {
                return acc + ex.sets.reduce((sAcc, set) => {
                    return sAcc + (Number(set.weight || 0) * Number(set.reps || 0));
                }, 0);
            }, 0);

            workoutsByName[log.workoutName].push({
                date: new Date(log.date),
                volume
            });
        });

        // Sort logs by date
        Object.keys(workoutsByName).forEach(name => {
            workoutsByName[name].sort((a, b) => a.date - b.date);
        });

        // Generate labels (all unique dates sorted)
        const allDates = [...new Set(logs.map(l => new Date(l.date).toLocaleDateString()))]
            .sort((a, b) => new Date(a) - new Date(b));

        // Create datasets
        const colors = [
            theme.palette.primary.main,
            theme.palette.secondary.main,
            theme.palette.error.main,
            theme.palette.success.main,
            theme.palette.warning.main,
            theme.palette.info.main
        ];

        const datasets = Object.keys(workoutsByName).map((name, index) => {
            const color = colors[index % colors.length];

            const data = allDates.map(date => {
                // Find log for this specific date
                // Note: This assumes one workout of a type per day. If multiple, it takes the last one.
                const log = workoutsByName[name].find(l => l.date.toLocaleDateString() === date);
                return log ? log.volume : null;
            });

            return {
                label: name,
                data,
                borderColor: color,
                backgroundColor: color,
                tension: 0.3,
                spanGaps: true,
                pointRadius: 4,
                pointHoverRadius: 6
            };
        });

        return {
            labels: allDates,
            datasets
        };
    }, [logs, theme]);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: false },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1, color: theme.palette.text.secondary },
                grid: { color: theme.palette.divider }
            },
            x: {
                ticks: { color: theme.palette.text.secondary },
                grid: { display: false }
            }
        }
    };

    const progressionOptions = {
        ...chartOptions,
        plugins: {
            legend: {
                display: true,
                labels: { color: theme.palette.text.primary }
            },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.dataset.label}: ${context.raw} kg`
                }
            }
        }
    };

    return (
        <Box sx={{ pb: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Welcome back, {user?.username}!
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Here's your activity overview.
                </Typography>
            </Box>

            {/* Stats Grid */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6}>
                    <Card>
                        <CardContent>
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                                    <ActivityIcon fontSize="small" />
                                    <Typography variant="subtitle2" fontWeight="bold">This Week</Typography>
                                </Box>
                                <Typography variant="h3" fontWeight="bold">{stats.thisWeek}</Typography>
                                <Typography variant="caption" color="text.secondary">Workouts completed</Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6}>
                    <Card>
                        <CardContent>
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}>
                                    <TrendingUpIcon fontSize="small" />
                                    <Typography variant="subtitle2" fontWeight="bold">Total</Typography>
                                </Box>
                                <Typography variant="h3" fontWeight="bold">{stats.totalWorkouts}</Typography>
                                <Typography variant="caption" color="text.secondary">Lifetime workouts</Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Progression Chart */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <GraphIcon color="secondary" />
                        <Typography variant="h6" fontWeight="bold">Progression (Volume Load)</Typography>
                    </Box>
                    <Box sx={{ height: 250 }}>
                        {logs.length > 0 ? (
                            <Line data={progressionData} options={progressionOptions} />
                        ) : (
                            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography color="text.secondary">Log workouts to see your progress!</Typography>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>

            {/* Consistency Chart */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <CalendarIcon color="primary" />
                        <Typography variant="h6" fontWeight="bold">Consistency</Typography>
                    </Box>
                    <Box sx={{ height: 200 }}>
                        <Bar data={consistencyData} options={chartOptions} />
                    </Box>
                </CardContent>
            </Card>

            {/* Recent Activity */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Recent Activity</Typography>
            <Stack spacing={2}>
                {logs.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No workouts logged yet.</Typography>
                ) : (
                    logs.slice().reverse().slice(0, 5).map(log => (
                        <Card key={log.id}>
                            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, '&:last-child': { pb: 2 } }}>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold">{log.workoutName}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {new Date(log.date).toLocaleDateString()} • {log.exercises.length} Exercises
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'primary.main' }}>
                                    <CheckCircleIcon fontSize="small" />
                                    <Typography variant="body2" fontWeight="bold">Done</Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    ))
                )}
            </Stack>
        </Box>
    );
};

export default Dashboard;
