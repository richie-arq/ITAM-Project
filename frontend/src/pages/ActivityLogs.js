import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { auditLogAPI, usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { ChevronDown } from 'lucide-react';
export const ActivityLogs = () => {
    const [logs, setLogs] = useState([]);
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 10 });
    const [loading, setLoading] = useState(true);
    const [filterEntity, setFilterEntity] = useState('');
    const [filterAction, setFilterAction] = useState('');
    const [selectedLogId, setSelectedLogId] = useState(null);
    useEffect(() => {
        loadUsers();
        loadLogs(1);
    }, [filterEntity, filterAction]);
    const loadUsers = async () => {
        try {
            const data = await usersAPI.getAll(100, 0);
            if (data && data.data) {
                setUsers(data.data);
            }
        }
        catch (error) {
            console.error('Error loading users:', error);
        }
    };
    const getUserName = (userId) => {
        if (!userId)
            return 'Sistema';
        const user = users.find(u => u.id === userId);
        return user ? `${user.first_name} ${user.last_name}` : `Usuario ${userId}`;
    };
    const loadLogs = async (page) => {
        setLoading(true);
        try {
            const offset = (page - 1) * 10;
            const filters = {};
            if (filterEntity)
                filters.entity_type = filterEntity;
            if (filterAction)
                filters.action = filterAction;
            const data = await auditLogAPI.getAll(10, offset, filters);
            if (data) {
                setLogs(data.data);
                setPagination({ total: data.total, currentPage: page, pageSize: 10 });
            }
        }
        catch (error) {
            toast.error('Error al cargar registros de actividad');
            console.error(error);
        }
        finally {
            setLoading(false);
        }
    };
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };
    const getActionColor = (action) => {
        switch (action.toLowerCase()) {
            case 'create':
                return 'bg-green-100 text-green-800';
            case 'update':
                return 'bg-blue-100 text-blue-800';
            case 'delete':
                return 'bg-red-100 text-red-800';
            case 'reassign':
                return 'bg-purple-100 text-purple-800';
            case 'status_change':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };
    const getActionLabel = (action) => {
        const actionMap = {
            'create': 'Crear',
            'update': 'Actualizar',
            'delete': 'Eliminar',
            'reassign': 'Reasignar',
            'status_change': 'Cambiar Estado',
        };
        return actionMap[action.toLowerCase()] || action;
    };
    const getEntityLabel = (entity) => {
        const entityMap = {
            'Asset': 'Activo',
            'User': 'Usuario',
            'Location': 'Ubicación',
        };
        return entityMap[entity] || entity;
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "flex justify-between items-center", children: _jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Registros de Actividad" }) }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsx("form", { onSubmit: (e) => {
                        e.preventDefault();
                        loadLogs(1);
                    }, className: "space-y-4", children: _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Tipo de Entidad" }), _jsxs("select", { value: filterEntity, onChange: (e) => setFilterEntity(e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", children: [_jsx("option", { value: "", children: "Todos" }), _jsx("option", { value: "Asset", children: "Activos" }), _jsx("option", { value: "User", children: "Usuarios" }), _jsx("option", { value: "Location", children: "Ubicaciones" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Acci\u00F3n" }), _jsxs("select", { value: filterAction, onChange: (e) => setFilterAction(e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", children: [_jsx("option", { value: "", children: "Todas" }), _jsx("option", { value: "create", children: "Crear" }), _jsx("option", { value: "update", children: "Actualizar" }), _jsx("option", { value: "delete", children: "Eliminar" }), _jsx("option", { value: "reassign", children: "Reasignar" }), _jsx("option", { value: "status_change", children: "Cambiar Estado" })] })] })] }) }) }), _jsxs("div", { className: "bg-white rounded-lg shadow overflow-hidden", children: [loading ? (_jsx("div", { className: "p-6 text-center text-gray-500", children: "Cargando registros..." })) : logs.length === 0 ? (_jsx("div", { className: "p-6 text-center text-gray-500", children: "No hay registros de actividad para mostrar" })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { className: "bg-gray-50 border-b border-gray-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Fecha y Hora" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Tipo de Entidad" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "ID Entidad" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Acci\u00F3n" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Usuario" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Detalles" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: logs.map((log) => (_jsxs("tr", { className: "hover:bg-gray-50 cursor-pointer", onClick: () => setSelectedLogId(selectedLogId === log.id ? null : log.id), children: [_jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: formatDate(log.timestamp) }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: log.entity_type }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: log.entity_id }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsx("span", { className: `px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(log.action)}`, children: getActionLabel(log.action) }) }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: getUserName(log.actor_user_id) }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-600", children: _jsxs("div", { className: "flex items-center gap-2", children: [log.details || '-', _jsx(ChevronDown, { size: 16, className: `transition-transform ${selectedLogId === log.id ? 'rotate-180' : ''}` })] }) })] }, log.id))) })] }) })), !loading && logs.length > 0 && (_jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Mostrando ", (pagination.currentPage - 1) * pagination.pageSize + 1, " a", ' ', Math.min(pagination.currentPage * pagination.pageSize, pagination.total), " de", ' ', pagination.total, " registros"] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => loadLogs(pagination.currentPage - 1), disabled: pagination.currentPage === 1, className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Anterior" }), _jsx("div", { className: "flex items-center gap-1", children: Array.from({ length: Math.ceil(pagination.total / pagination.pageSize) }, (_, i) => i + 1).map((page) => (_jsx("button", { onClick: () => loadLogs(page), className: `px-3 py-2 rounded-md text-sm font-medium ${pagination.currentPage === page
                                                ? 'bg-primary-500 text-white'
                                                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`, children: page }, page))) }), _jsx("button", { onClick: () => loadLogs(pagination.currentPage + 1), disabled: pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize), className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Siguiente" })] })] }))] }), selectedLogId && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4", onClick: () => setSelectedLogId(null), children: _jsx("div", { className: "bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto", onClick: (e) => e.stopPropagation(), children: (() => {
                        const selectedLog = logs.find(l => l.id === selectedLogId);
                        if (!selectedLog)
                            return null;
                        return (_jsxs("div", { children: [_jsx("div", { className: "bg-primary-50 px-6 py-4 border-b border-primary-200", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-2xl font-bold text-primary-900", children: "Detalles del Registro" }), _jsx("button", { onClick: () => setSelectedLogId(null), className: "text-gray-400 hover:text-gray-600", children: "\u2715" })] }) }), _jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "ID del Registro" }), _jsx("p", { className: "text-gray-900", children: selectedLog.id })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "Fecha y Hora" }), _jsx("p", { className: "text-gray-900", children: formatDate(selectedLog.timestamp) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "Tipo de Entidad" }), _jsx("p", { className: "text-gray-900", children: selectedLog.entity_type })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "ID de la Entidad" }), _jsx("p", { className: "text-gray-900", children: selectedLog.entity_id })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "Acci\u00F3n" }), _jsx("span", { className: `px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(selectedLog.action)}`, children: getActionLabel(selectedLog.action) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-1", children: "Usuario" }), _jsx("p", { className: "text-gray-900", children: getUserName(selectedLog.actor_user_id) })] })] }), selectedLog.details && (_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Detalles" }), _jsx("div", { className: "bg-gray-50 p-4 rounded-md", children: _jsx("p", { className: "text-gray-900 whitespace-pre-wrap break-words", children: selectedLog.details }) })] })), selectedLog.before && Object.keys(selectedLog.before).length > 0 && (_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Estado Anterior" }), _jsx("div", { className: "bg-red-50 p-4 rounded-md border border-red-200 overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-red-200", children: [_jsx("th", { className: "text-left py-2 px-3 font-semibold text-red-900", children: "Campo" }), _jsx("th", { className: "text-left py-2 px-3 font-semibold text-red-900", children: "Valor" })] }) }), _jsx("tbody", { children: Object.entries(selectedLog.before).map(([key, value]) => (_jsxs("tr", { className: "border-b border-red-100 hover:bg-red-100", children: [_jsx("td", { className: "py-2 px-3 font-medium text-red-900", children: key }), _jsx("td", { className: "py-2 px-3 text-red-800", children: typeof value === 'object' ? JSON.stringify(value) : String(value) })] }, key))) })] }) })] })), selectedLog.after && Object.keys(selectedLog.after).length > 0 && (_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Estado Nuevo" }), _jsx("div", { className: "bg-green-50 p-4 rounded-md border border-green-200 overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-green-200", children: [_jsx("th", { className: "text-left py-2 px-3 font-semibold text-green-900", children: "Campo" }), _jsx("th", { className: "text-left py-2 px-3 font-semibold text-green-900", children: "Valor" })] }) }), _jsx("tbody", { children: Object.entries(selectedLog.after).map(([key, value]) => (_jsxs("tr", { className: "border-b border-green-100 hover:bg-green-100", children: [_jsx("td", { className: "py-2 px-3 font-medium text-green-900", children: key }), _jsx("td", { className: "py-2 px-3 text-green-800", children: typeof value === 'object' ? JSON.stringify(value) : String(value) })] }, key))) })] }) })] })), selectedLog.action.toLowerCase() === 'delete' &&
                                            selectedLog.before &&
                                            Object.keys(selectedLog.before).length > 0 && (_jsxs("div", { className: "bg-orange-50 p-4 rounded-md border-2 border-orange-400", children: [_jsxs("h4", { className: "font-semibold text-orange-900 mb-3", children: ["\u26A0\uFE0F Datos del ", getEntityLabel(selectedLog.entity_type), " Eliminado"] }), _jsxs("p", { className: "text-sm text-orange-800 mb-3", children: ["Se elimin\u00F3 el ", getEntityLabel(selectedLog.entity_type).toLowerCase(), " con los siguientes datos:"] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-orange-300 bg-orange-100", children: [_jsx("th", { className: "text-left py-2 px-3 font-semibold text-orange-900", children: "Campo" }), _jsx("th", { className: "text-left py-2 px-3 font-semibold text-orange-900", children: "Valor Eliminado" })] }) }), _jsx("tbody", { children: Object.entries(selectedLog.before).map(([key, value]) => (_jsxs("tr", { className: "border-b border-orange-100 hover:bg-orange-100", children: [_jsx("td", { className: "py-2 px-3 font-medium text-orange-900", children: key }), _jsx("td", { className: "py-2 px-3 text-orange-800", children: typeof value === 'object' ? JSON.stringify(value) : String(value) })] }, key))) })] }) })] })), (!selectedLog.before || Object.keys(selectedLog.before).length === 0) &&
                                            (!selectedLog.after || Object.keys(selectedLog.after).length === 0) &&
                                            !selectedLog.details && (_jsx("div", { className: "bg-yellow-50 p-4 rounded-md border border-yellow-200", children: _jsx("p", { className: "text-sm text-yellow-800", children: "No hay informaci\u00F3n detallada de cambios para este registro." }) }))] }), _jsx("div", { className: "bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end", children: _jsx("button", { onClick: () => setSelectedLogId(null), className: "px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors", children: "Cerrar" }) })] }));
                    })() }) }))] }));
};
