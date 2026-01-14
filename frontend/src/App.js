import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Assets } from './pages/Assets';
import { Locations } from './pages/Locations';
import { Users } from './pages/Users';
import { ActivityLogs } from './pages/ActivityLogs';
import { Login } from './pages/Login';
import { Toaster } from 'react-hot-toast';
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
        return _jsx(Navigate, { to: "/login" });
    }
    return _jsx(_Fragment, { children: children });
};
function App() {
    return (_jsxs(_Fragment, { children: [_jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/*", element: _jsx(ProtectedRoute, { children: _jsx(Layout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "/assets", element: _jsx(Assets, {}) }), _jsx(Route, { path: "/locations", element: _jsx(Locations, {}) }), _jsx(Route, { path: "/users", element: _jsx(Users, {}) }), _jsx(Route, { path: "/activity-logs", element: _jsx(ActivityLogs, {}) })] }) }) }) })] }) }), _jsx(Toaster, { position: "top-right" })] }));
}
export default App;
