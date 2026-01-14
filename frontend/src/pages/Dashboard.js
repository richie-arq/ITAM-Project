import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Package, MapPin, Users, Activity } from 'lucide-react';
import { healthAPI, assetsAPI, locationsAPI, usersAPI } from '../services/api';
const StatCard = ({ icon, label, value, }) => (_jsxs("div", { className: "bg-white rounded-lg shadow p-6 flex items-center gap-4", children: [_jsx("div", { className: "text-primary-600 bg-primary-100 p-3 rounded-lg", children: icon }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-600 text-sm", children: label }), _jsx("p", { className: "text-2xl font-bold text-gray-900", children: value })] })] }));
export const Dashboard = () => {
    const [health, setHealth] = useState(null);
    const [stats, setStats] = useState({ assets: 0, locations: 0, users: 0 });
    useEffect(() => {
        const loadData = async () => {
            try {
                const [healthData, assetsData, locationsData, usersData] = await Promise.all([
                    healthAPI.check(),
                    assetsAPI.getAll(100, 0),
                    locationsAPI.getAll(100, 0),
                    usersAPI.getAll(100, 0),
                ]);
                if (healthData) {
                    setHealth(healthData);
                }
                console.log('Dashboard data loaded:', { assetsData, locationsData, usersData });
                setStats({
                    assets: assetsData?.total || 0,
                    locations: locationsData?.total || 0,
                    users: usersData?.total || 0,
                });
            }
            catch (error) {
                console.error('Error loading dashboard data:', error);
                // Fallback values
                setStats({ assets: 0, locations: 0, users: 0 });
            }
        };
        loadData();
    }, []);
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Dashboard" }), _jsx("p", { className: "text-gray-600 mt-2", children: "Bienvenido al Sistema de Gesti\u00F3n de Activos IT" })] }), health && (_jsx("div", { className: "bg-blue-50 border border-blue-200 rounded-lg p-4", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Activity, { className: "text-blue-600", size: 20 }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-blue-900", children: "Estado del Sistema" }), _jsxs("p", { className: "text-sm text-blue-700", children: [health.app, " v", health.version, " - Ambiente: ", health.environment] })] })] }) })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [_jsx(StatCard, { icon: _jsx(Package, { size: 24 }), label: "Activos Totales", value: stats.assets }), _jsx(StatCard, { icon: _jsx(MapPin, { size: 24 }), label: "Ubicaciones", value: stats.locations }), _jsx(StatCard, { icon: _jsx(Users, { size: 24 }), label: "Usuarios", value: stats.users })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Inicio R\u00E1pido" }), _jsxs("ul", { className: "space-y-2 text-gray-600", children: [_jsx("li", { children: "\u2713 Gestiona activos IT en tu organizaci\u00F3n" }), _jsx("li", { children: "\u2713 Registra ubicaciones y asignaciones" }), _jsx("li", { children: "\u2713 Administra usuarios y departamentos" }), _jsx("li", { children: "\u2713 Historial de cambios con auditor\u00EDa" })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Funcionalidades" }), _jsxs("ul", { className: "space-y-2 text-gray-600", children: [_jsx("li", { children: "\u2713 CRUD completo de activos" }), _jsx("li", { children: "\u2713 B\u00FAsqueda y filtrado avanzado" }), _jsx("li", { children: "\u2713 Exportaci\u00F3n a CSV y Excel" }), _jsx("li", { children: "\u2713 Auditor\u00EDa de cambios" })] })] })] })] }));
};
