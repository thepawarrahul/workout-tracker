import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    TextField,
    IconButton,
    Stack,
    AppBar,
    Toolbar,
    Container,
    Paper
} from '@mui/material';
import {
    CheckCircle as CheckCircleIcon,
    RadioButtonUnchecked as UncheckedIcon,
    AccessTime as ClockIcon,
    ArrowBack as BackIcon
} from '@mui/icons-material';

const WorkoutLogger = () => {
    const { workouts, logWorkout } = useData();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [selectedWorkoutId, setSelectedWorkoutId] = useState(searchParams.get('workoutId') || '');
    const [activeWorkout, setActiveWorkout] = useState(null);
    const [logs, setLogs] = useState({});
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        if (selectedWorkoutId) {
            const workout = workouts.find(w => w.id === selectedWorkoutId);
            if (workout) {
                setActiveWorkout(workout);
                const initialLogs = {};
                workout.exercises.forEach((ex, exIdx) => {
                    initialLogs[exIdx] = [];
                    for (let i = 0; i < ex.defaultSets; i++) {
                        initialLogs[exIdx].push({
                            weight: '',
                            reps: ex.defaultReps,
                            completed: false
                        });
                    }
                });
                setLogs(initialLogs);
            }
        }
    }, [selectedWorkoutId, workouts]);

    useEffect(() => {
        let interval;
        if (activeWorkout) {
            interval = setInterval(() => setDuration(d => d + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [activeWorkout]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleLogChange = (exIdx, setIdx, field, value) => {
        const newLogs = { ...logs };
        newLogs[exIdx][setIdx][field] = value;
        setLogs(newLogs);
    };

    const toggleSetComplete = (exIdx, setIdx) => {
        const newLogs = { ...logs };
        newLogs[exIdx][setIdx].completed = !newLogs[exIdx][setIdx].completed;
        setLogs(newLogs);
    };

    const handleFinish = () => {
        if (!activeWorkout) return;

        const exercisesLog = activeWorkout.exercises.map((ex, exIdx) => ({
            name: ex.name,
            sets: logs[exIdx].filter(s => s.completed || s.weight).map(s => ({
                weight: s.weight,
                reps: s.reps
            }))
        }));

        logWorkout({
            workoutName: activeWorkout.name,
            duration,
            exercises: exercisesLog
        });

        navigate('/');
    };

    if (!activeWorkout) {
        return (
            <Box sx={{ py: 4 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>Log Workout</Typography>
                <Typography color="text.secondary" mb={3}>Select a workout to start:</Typography>
                <Stack spacing={2}>
                    {workouts.length === 0 ? (
                        <Button
                            variant="contained"
                            onClick={() => navigate('/workouts')}
                        >
                            Create a Workout Plan
                        </Button>
                    ) : (
                        workouts.map(w => (
                            <Card
                                key={w.id}
                                onClick={() => setSelectedWorkoutId(w.id)}
                                sx={{ cursor: 'pointer', '&:hover': { borderColor: 'primary.main', border: 1 } }}
                            >
                                <CardContent>
                                    <Typography variant="h6" fontWeight="bold">{w.name}</Typography>
                                    <Typography variant="body2" color="text.secondary">{w.exercises.length} Exercises</Typography>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </Stack>
            </Box>
        );
    }

    return (
        <Box sx={{ pb: 10 }}>
            {/* Sticky Header for Active Workout */}
            <AppBar position="fixed" color="default" sx={{ top: 0, left: 0, right: 0 }} elevation={2}>
                <Toolbar>
                    <IconButton edge="start" onClick={() => setActiveWorkout(null)}>
                        <BackIcon />
                    </IconButton>
                    <Box sx={{ flexGrow: 1, ml: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" lineHeight={1.2}>
                            {activeWorkout.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'primary.main' }}>
                            <ClockIcon fontSize="small" />
                            <Typography variant="caption" fontWeight="bold">
                                {formatTime(duration)}
                            </Typography>
                        </Box>
                    </Box>
                    <Button variant="contained" size="small" onClick={handleFinish}>
                        Finish
                    </Button>
                </Toolbar>
            </AppBar>

            {/* Spacer for fixed header */}
            <Toolbar />

            <Container sx={{ pt: 2 }}>
                <Stack spacing={2}>
                    {activeWorkout.exercises.map((ex, exIdx) => (
                        <Card key={exIdx}>
                            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                <Typography variant="subtitle1" fontWeight="bold" mb={2}>{ex.name}</Typography>

                                <Box sx={{ display: 'grid', gridTemplateColumns: '30px 1fr 1fr 40px', gap: 1, mb: 1, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">Set</Typography>
                                    <Typography variant="caption" color="text.secondary">kg</Typography>
                                    <Typography variant="caption" color="text.secondary">Reps</Typography>
                                    <Box />
                                </Box>

                                <Stack spacing={1}>
                                    {logs[exIdx]?.map((set, setIdx) => (
                                        <Box
                                            key={setIdx}
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: '30px 1fr 1fr 40px',
                                                gap: 1,
                                                alignItems: 'center',
                                                opacity: set.completed ? 0.5 : 1
                                            }}
                                        >
                                            <Typography variant="body2" align="center" color="text.secondary">
                                                {setIdx + 1}
                                            </Typography>
                                            <TextField
                                                size="small"
                                                type="number"
                                                placeholder="-"
                                                value={set.weight}
                                                onChange={(e) => handleLogChange(exIdx, setIdx, 'weight', e.target.value)}
                                                inputProps={{ style: { textAlign: 'center', padding: '4px' } }}
                                            />
                                            <TextField
                                                size="small"
                                                type="number"
                                                placeholder="-"
                                                value={set.reps}
                                                onChange={(e) => handleLogChange(exIdx, setIdx, 'reps', e.target.value)}
                                                inputProps={{ style: { textAlign: 'center', padding: '4px' } }}
                                            />
                                            <IconButton
                                                color={set.completed ? "success" : "default"}
                                                onClick={() => toggleSetComplete(exIdx, setIdx)}
                                                size="small"
                                            >
                                                {set.completed ? <CheckCircleIcon /> : <UncheckedIcon />}
                                            </IconButton>
                                        </Box>
                                    ))}
                                </Stack>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            </Container>
        </Box>
    );
};

export default WorkoutLogger;
