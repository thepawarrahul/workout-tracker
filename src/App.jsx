import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import WorkoutBuilder from './pages/WorkoutBuilder';
import WorkoutLogger from './pages/WorkoutLogger';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/auth" />;

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="workouts" element={<WorkoutBuilder />} />
        <Route path="log" element={<WorkoutLogger />} />
      </Route>
    </Routes>
  );
}

export default App;
