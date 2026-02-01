import { Navigate, Outlet } from 'react-router-dom';
import { tokenUtils } from '../services/api';

const ProtectedRoute = () => {
    const isAuthenticated = tokenUtils.isAuthenticated();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
