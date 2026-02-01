import { Navigate, Outlet } from 'react-router-dom';
import { tokenUtils } from '../services/api';

const RedirectIfAuthenticated = () => {
    const isAuthenticated = tokenUtils.isAuthenticated();

    // If already logged in, redirect to dashboard
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    // Otherwise, render the child route (Login/Register)
    return <Outlet />;
};

export default RedirectIfAuthenticated;
