import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const { user } = useAuth();
    const [workouts, setWorkouts] = useState([]);
    const [logs, setLogs] = useState([]);

    // Load data when user changes
    useEffect(() => {
        if (user) {
            const allWorkouts = JSON.parse(localStorage.getItem('workouts') || '[]');
            const allLogs = JSON.parse(localStorage.getItem('workout_logs') || '[]');

            // Filter for current user
            setWorkouts(allWorkouts.filter(w => w.userId === user.id));
            setLogs(allLogs.filter(l => l.userId === user.id));
        } else {
            setWorkouts([]);
            setLogs([]);
        }
    }, [user]);

    const saveWorkout = (workout) => {
        if (!user) return;

        const newWorkout = { ...workout, id: Date.now().toString(), userId: user.id };
        const allWorkouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        const updatedWorkouts = [...allWorkouts, newWorkout];

        localStorage.setItem('workouts', JSON.stringify(updatedWorkouts));
        setWorkouts(prev => [...prev, newWorkout]);
    };

    const logWorkout = (log) => {
        if (!user) return;

        const newLog = {
            ...log,
            id: Date.now().toString(),
            userId: user.id,
            date: new Date().toISOString()
        };

        const allLogs = JSON.parse(localStorage.getItem('workout_logs') || '[]');
        const updatedLogs = [...allLogs, newLog];

        localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
        setLogs(prev => [...prev, newLog]);
    };

    const deleteWorkout = (id) => {
        if (!user) return;

        const allWorkouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        const updatedWorkouts = allWorkouts.filter(w => w.id !== id);

        localStorage.setItem('workouts', JSON.stringify(updatedWorkouts));
        setWorkouts(prev => prev.filter(w => w.id !== id));
    };

    return (
        <DataContext.Provider value={{ workouts, logs, saveWorkout, logWorkout, deleteWorkout }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
