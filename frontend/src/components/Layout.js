import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Home, Package, MapPin, Users, LogOut, History } from 'lucide-react';
export const Layout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const isActive = (path) => location.pathname === path;
    const menuItems = [
        { path: '/', label: 'Dashboard', icon: Home },
        { path: '/assets', label: 'Activos', icon: Package },
        { path: '/locations', label: 'Ubicaciones', icon: MapPin },
        { path: '/users', label: 'Usuarios', icon: Users },
        { path: '/activity-logs', label: 'Registros de Actividad', icon: History },
    ];
    return (_jsxs("div", { className: "flex h-screen bg-gray-50", children: [_jsx("aside", { className: `${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-primary-900 text-white transition-transform duration-300 md:relative md:translate-x-0`, children: _jsxs("div", { className: "flex flex-col h-full", children: [_jsxs("div", { className: "flex items-center justify-between p-6 border-b border-primary-800", children: [_jsx("h1", { className: "text-2xl font-bold", children: "AM System" }), _jsx("button", { onClick: () => setSidebarOpen(false), className: "md:hidden", children: _jsx(X, { size: 24 }) })] }), _jsx("nav", { className: "flex-1 px-4 py-8", children: _jsx("ul", { className: "space-y-2", children: menuItems.map(({ path, label, icon: Icon }) => (_jsx("li", { children: _jsxs(Link, { to: path, onClick: () => setSidebarOpen(false), className: `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive(path)
                                            ? 'bg-primary-700 text-white'
                                            : 'text-primary-100 hover:bg-primary-800'}`, children: [_jsx(Icon, { size: 20 }), _jsx("span", { children: label })] }) }, path))) }) }), _jsx("div", { className: "p-4 border-t border-primary-800", children: _jsxs("button", { onClick: () => {
                                    localStorage.removeItem('token');
                                    localStorage.removeItem('user');
                                    navigate('/login');
                                }, className: "flex items-center gap-3 w-full px-4 py-3 text-primary-100 hover:bg-primary-800 rounded-lg transition-colors", children: [_jsx(LogOut, { size: 20 }), _jsx("span", { children: "Salir" })] }) })] }) }), _jsxs("div", { className: "flex-1 flex flex-col overflow-hidden", children: [_jsxs("header", { className: "bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between", children: [_jsx("button", { onClick: () => setSidebarOpen(true), className: "md:hidden", children: _jsx(Menu, { size: 24 }) }), _jsx("div", { className: "flex-1 ml-4", children: _jsx("h2", { className: "text-xl font-semibold text-gray-800", children: "IT Asset Management System" }) })] }), _jsx("main", { className: "flex-1 overflow-auto p-6", children: children })] })] }));
};
