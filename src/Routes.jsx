import React, { useEffect } from 'react';
import { Navigate, useNavigate, useRoutes } from 'react-router-dom';
import Dashboard from './components/dashboard/Dashboard';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import Profile from './components/user/Profile';


import { useAuth } from './authContext';


const ProjectRoutes = () => {
    const { currentUser, setCurrentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const userIdFromStorage = localStorage.getItem('userId');
        if (userIdFromStorage && !currentUser) {
            setCurrentUser({ id: userIdFromStorage });
        }
        if(!userIdFromStorage && !["/login","/signup"].includes(window.location.pathname)) {
            navigate('/login');
        }
        if(userIdFromStorage && ["/login","/signup","/auth"].includes(window.location.pathname)) {
            navigate('/dashboard');
        }

}, [currentUser, setCurrentUser, navigate]);

    let elements = useRoutes([
        { path: '/', element: <Dashboard /> },
        { path: '/dashboard', element: <Dashboard /> },
        { path: '/login', element: <Login /> },
        { path: '/auth', element: <Navigate to="/login" replace /> },
        { path: '/signup', element: <Signup /> },
        { path: '/profile', element: <Profile /> },
    ]);
    return elements;
}

export default ProjectRoutes;
