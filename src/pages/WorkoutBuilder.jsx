import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    TextField,
    IconButton,
    Stack,
    Fab,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Divider
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Save as SaveIcon,
    PlayArrow as PlayIcon
} from '@mui/icons-material';

const WorkoutBuilder = () => {
    const { saveWorkout, workouts, deleteWorkout } = useData();
    const [isCreating, setIsCreating] = useState(false);
    const [name, setName] = useState('');
    const [exercises, setExercises] = useState([{ name: '', defaultSets: 3, defaultReps: 10 }]);
    const navigate = useNavigate();

    const handleAddExercise = () => {
        setExercises([...exercises, { name: '', defaultSets: 3, defaultReps: 10 }]);
    };

    const handleExerciseChange = (index, field, value) => {
        const newExercises = [...exercises];
        newExercises[index][field] = value;
        setExercises(newExercises);
    };

    const handleRemoveExercise = (index) => {
        setExercises(exercises.filter((_, i) => i !== index));
    };

    const handleSave = () => {
        if (!name.trim()) return;
        saveWorkout({ name, exercises });
        setIsCreating(false);
        setName('');
        setExercises([{ name: '', defaultSets: 3, defaultReps: 10 }]);
    };

    return (
        <Box sx={{ pb: 8 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Workout Plans</Typography>
                {!isCreating && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setIsCreating(true)}
                    >
                        New Plan
                    </Button>
                )}
            </Box>

            {isCreating ? (
                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Create New Plan</Typography>

                        <TextField
                            fullWidth
                            label="Workout Name"
                            placeholder="e.g., Chest Day"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            sx={{ mb: 3 }}
                            autoFocus
                        />

                        <Typography variant="subtitle2" color="text.secondary" mb={2}>Exercises</Typography>
                        <Stack spacing={2} mb={3}>
                            {exercises.map((ex, i) => (
                                <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                                    <Box sx={{ flex: 1 }}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Exercise Name"
                                            value={ex.name}
                                            onChange={(e) => handleExerciseChange(i, 'name', e.target.value)}
                                            sx={{ mb: 1 }}
                                        />
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <TextField
                                                size="small"
                                                label="Sets"
                                                type="number"
                                                value={ex.defaultSets}
                                                onChange={(e) => handleExerciseChange(i, 'defaultSets', e.target.value)}
                                                sx={{ width: 80 }}
                                            />
                                            <TextField
                                                size="small"
                                                label="Reps"
                                                type="number"
                                                value={ex.defaultReps}
                                                onChange={(e) => handleExerciseChange(i, 'defaultReps', e.target.value)}
                                                sx={{ width: 80 }}
                                            />
                                        </Box>
                                    </Box>
                                    {exercises.length > 1 && (
                                        <IconButton
                                            color="error"
                                            onClick={() => handleRemoveExercise(i)}
                                            sx={{ mt: 0.5 }}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    )}
                                </Box>
                            ))}
                            <Button
                                startIcon={<AddIcon />}
                                onClick={handleAddExercise}
                                sx={{ alignSelf: 'flex-start' }}
                            >
                                Add Exercise
                            </Button>
                        </Stack>

                        <Stack direction="row" spacing={2}>
                            <Button
                                variant="contained"
                                fullWidth
                                startIcon={<SaveIcon />}
                                onClick={handleSave}
                            >
                                Save Plan
                            </Button>
                            <Button
                                variant="outlined"
                                fullWidth
                                onClick={() => setIsCreating(false)}
                            >
                                Cancel
                            </Button>
                        </Stack>
                    </CardContent>
                </Card>
            ) : (
                <Stack spacing={2}>
                    {workouts.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 8 }}>
                            <Typography color="text.secondary">No workout plans yet.</Typography>
                            <Typography variant="body2" color="text.secondary">Create one to get started!</Typography>
                        </Box>
                    ) : (
                        workouts.map(workout => (
                            <Card key={workout.id}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                        <Typography variant="h6" fontWeight="bold">{workout.name}</Typography>
                                        <IconButton
                                            size="small"
                                            color="default"
                                            onClick={() => deleteWorkout(workout.id)}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Box>

                                    <List dense disablePadding>
                                        {workout.exercises.map((ex, i) => (
                                            <ListItem key={i} disablePadding sx={{ py: 0.5 }}>
                                                <ListItemText
                                                    primary={ex.name}
                                                    secondary={`${ex.defaultSets} sets × ${ex.defaultReps} reps`}
                                                    primaryTypographyProps={{ variant: 'body2' }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>

                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        startIcon={<PlayIcon />}
                                        sx={{ mt: 2 }}
                                        onClick={() => navigate(`/log?workoutId=${workout.id}`)}
                                    >
                                        Start Workout
                                    </Button>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </Stack>
            )}
        </Box>
    );
};

export default WorkoutBuilder;
