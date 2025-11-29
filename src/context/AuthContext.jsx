import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for active session
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const hashPassword = async (password) => {
        const msgBuffer = new TextEncoder().encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const register = async (username, password) => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');

        if (users.find(u => u.username === username)) {
            throw new Error('Username already exists');
        }

        const passwordHash = await hashPassword(password);
        const newUser = { username, passwordHash, id: Date.now().toString() };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Auto login
        login(username, password);
    };

    const login = async (username, password) => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const passwordHash = await hashPassword(password);

        const foundUser = users.find(u => u.username === username && u.passwordHash === passwordHash);

        if (!foundUser) {
            throw new Error('Invalid credentials');
        }

        // Don't store password hash in session for extra safety, just user info
        const sessionUser = { username: foundUser.username, id: foundUser.id };
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        setUser(sessionUser);
    };

    const logout = () => {
        localStorage.removeItem('currentUser');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
