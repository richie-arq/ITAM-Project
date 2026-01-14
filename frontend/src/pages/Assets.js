import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { assetsAPI, usersAPI, locationsAPI } from '../services/api';
import { AssetStatus, AssetType } from '../types';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Edit2, Trash2, Plus, Search, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
export const Assets = () => {
    const [assets, setAssets] = useState([]);
    const [users, setUsers] = useState([]);
    const [locations, setLocations] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 10 });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [showUserModal, setShowUserModal] = useState(false);
    const [showUserAssetsModal, setShowUserAssetsModal] = useState(false);
    const [showAssetDetailsModal, setShowAssetDetailsModal] = useState(false);
    const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [assetToDelete, setAssetToDelete] = useState(null);
    const [userAssets, setUserAssets] = useState([]);
    const [editingAsset, setEditingAsset] = useState(null);
    const [locationSearch, setLocationSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');
    const [deleteConfirmData, setDeleteConfirmData] = useState({ assetName: '', reason: '' });
    const [formData, setFormData] = useState({
        internal_id: '',
        asset_type: '',
        brand: '',
        model: '',
        serial_number: '',
        purchase_date: '',
        warranty_start: '',
        warranty_end: '',
        acquisition_cost: '',
        cost_center: '',
        asset_tag: '',
        vendor: '',
        owner: '',
        part_number: '',
        rfid_qr: '',
    });
    // Cargar datos al montar
    useEffect(() => {
        loadAssets(1);
        loadUsersAndLocations();
    }, []);
    // Recargar activos cuando cambia el filtro de estado
    useEffect(() => {
        if (filterStatus !== '') {
            loadAssets(1);
        }
    }, [filterStatus]);
    const loadAssets = async (page) => {
        setLoading(true);
        try {
            const offset = (page - 1) * 10;
            let data;
            // Si hay búsqueda, usar el endpoint de search específico
            if (searchQuery) {
                data = await assetsAPI.search(searchQuery, 10, offset);
            }
            else {
                // Si no hay búsqueda, usar el endpoint con filtros
                const filters = {};
                if (filterStatus)
                    filters.status = filterStatus;
                data = await assetsAPI.getAll(10, offset, filters);
            }
            if (data) {
                setAssets(data.data);
                setPagination({ total: data.total, currentPage: page, pageSize: 10 });
            }
        }
        catch (error) {
            toast.error('Error al cargar activos');
            console.error(error);
        }
        finally {
            setLoading(false);
        }
    };
    const loadUsersAndLocations = async () => {
        try {
            const [usersData, locationsData] = await Promise.all([
                usersAPI.getAll(100, 0),
                locationsAPI.getAll(100, 0),
            ]);
            if (usersData && usersData.data) {
                setUsers(usersData.data);
            }
            if (locationsData && locationsData.data) {
                setLocations(locationsData.data);
            }
        }
        catch (error) {
            console.error('Error loading users and locations:', error);
        }
    };
    const resetForm = () => {
        setFormData({
            internal_id: '',
            asset_type: '',
            brand: '',
            model: '',
            serial_number: '',
            purchase_date: '',
            warranty_start: '',
            warranty_end: '',
            acquisition_cost: '',
            cost_center: '',
            asset_tag: '',
            vendor: '',
            owner: '',
            part_number: '',
            rfid_qr: '',
        });
        setSelectedLocation(null);
        setSelectedUser(null);
    };
    const handleOpenModal = (asset) => {
        resetForm();
        if (asset) {
            setEditingAsset(asset);
            setFormData({
                internal_id: asset.internal_id,
                asset_type: asset.asset_type,
                brand: asset.brand,
                model: asset.model,
                serial_number: asset.serial_number,
                purchase_date: asset.purchase_date || '',
                warranty_start: asset.warranty_start || '',
                warranty_end: asset.warranty_end || '',
                acquisition_cost: asset.acquisition_cost.toString(),
                cost_center: asset.cost_center || '',
                asset_tag: asset.asset_tag || '',
                vendor: asset.vendor || '',
                owner: asset.owner || '',
                part_number: asset.part_number || '',
                rfid_qr: asset.rfid_qr || '',
            });
            setSelectedLocation(locations.find(l => l.id === asset.location_id) || null);
            setSelectedUser(users.find(u => u.id === asset.assigned_user_id) || null);
        }
        else {
            setEditingAsset(null);
        }
        setShowModal(true);
    };
    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedLocation) {
            toast.error('Por favor selecciona una ubicación');
            return;
        }
        if (!selectedUser) {
            toast.error('Por favor selecciona un usuario');
            return;
        }
        setSubmitting(true);
        try {
            const payload = {
                internal_id: formData.internal_id,
                asset_type: formData.asset_type.toLowerCase(),
                brand: formData.brand,
                model: formData.model,
                serial_number: formData.serial_number,
                purchase_date: formData.purchase_date,
                warranty_start: formData.warranty_start,
                warranty_end: formData.warranty_end,
                acquisition_cost: parseFloat(formData.acquisition_cost),
                location_id: selectedLocation.id,
                assigned_user_id: selectedUser.id,
                cost_center: formData.cost_center,
                asset_tag: formData.asset_tag,
                vendor: formData.vendor,
                owner: formData.owner,
                part_number: formData.part_number || undefined,
                rfid_qr: formData.rfid_qr || undefined,
            };
            if (editingAsset) {
                await assetsAPI.update(editingAsset.id, payload);
                toast.success('Activo actualizado exitosamente');
            }
            else {
                await assetsAPI.create(payload);
                toast.success('Activo creado exitosamente');
            }
            handleCloseModal();
            loadAssets(1);
        }
        catch (error) {
            console.error(error);
            toast.error(editingAsset ? 'Error al actualizar activo' : 'Error al crear activo');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleSearch = (e) => {
        e.preventDefault();
        loadAssets(1);
    };
    const handleDeleteClick = (asset) => {
        setAssetToDelete(asset);
        setDeleteConfirmData({ assetName: '', reason: '' });
        setShowDeleteConfirmModal(true);
    };
    const handleConfirmDelete = async () => {
        if (!assetToDelete)
            return;
        if (deleteConfirmData.assetName !== assetToDelete.internal_id) {
            toast.error('El nombre del activo no coincide');
            return;
        }
        if (!deleteConfirmData.reason.trim()) {
            toast.error('Debes ingresar un motivo de eliminación');
            return;
        }
        try {
            setSubmitting(true);
            await assetsAPI.delete(assetToDelete.id, deleteConfirmData.reason);
            toast.success('Activo eliminado exitosamente');
            setShowDeleteConfirmModal(false);
            setAssetToDelete(null);
            loadAssets(pagination.currentPage);
        }
        catch (error) {
            toast.error('Error al eliminar activo');
            console.error(error);
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleViewAssetDetails = (asset) => {
        setSelectedAsset(asset);
        setShowAssetDetailsModal(true);
    };
    const handleSaveQuickChanges = async () => {
        if (!selectedAsset)
            return;
        try {
            setSubmitting(true);
            // Crear payload solo con los campos que pueden cambiar en la vista rápida
            const updatePayload = {
                status: selectedAsset.status,
                location_id: selectedAsset.location_id,
                assigned_user_id: selectedAsset.assigned_user_id,
            };
            await assetsAPI.update(selectedAsset.id, updatePayload);
            toast.success('Cambios guardados exitosamente');
            setShowAssetDetailsModal(false);
            loadAssets(pagination.currentPage);
        }
        catch (error) {
            toast.error('Error al guardar cambios');
            console.error(error);
        }
        finally {
            setSubmitting(false);
        }
    };
    const filteredLocations = locations.filter(l => locationSearch === '' ||
        `${l.building} ${l.floor} ${l.area}`
            .toLowerCase()
            .includes(locationSearch.toLowerCase()));
    const filteredUsers = users.filter(u => userSearch === '' ||
        `${u.first_name} ${u.last_name} ${u.email}`
            .toLowerCase()
            .includes(userSearch.toLowerCase()));
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Activos" }), _jsxs(Button, { variant: "primary", onClick: () => handleOpenModal(), children: [_jsx(Plus, { size: 20, className: "mr-2" }), "Nuevo Activo"] })] }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsxs("form", { onSubmit: handleSearch, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Buscar" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Buscar por ID, marca, modelo...", className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Estado" }), _jsxs("select", { value: filterStatus, onChange: (e) => setFilterStatus(e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", children: [_jsx("option", { value: "", children: "Todos los estados" }), _jsx("option", { value: AssetStatus.ACTIVO, children: "Activo" }), _jsx("option", { value: AssetStatus.EN_REPARACION, children: "En Reparaci\u00F3n" }), _jsx("option", { value: AssetStatus.EN_INVENTARIO, children: "En Inventario" }), _jsx("option", { value: AssetStatus.BAJA, children: "Baja" })] })] })] }), _jsxs(Button, { variant: "secondary", type: "submit", disabled: loading, children: [_jsx(Search, { size: 20, className: "mr-2" }), "Buscar"] })] }) }), _jsxs("div", { className: "bg-white rounded-lg shadow overflow-hidden", children: [loading ? (_jsx("div", { className: "p-6 text-center text-gray-500", children: "Cargando activos..." })) : assets.length === 0 ? (_jsx("div", { className: "p-6 text-center text-gray-500", children: "No hay activos para mostrar" })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { className: "bg-gray-50 border-b border-gray-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "ID" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Marca" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Modelo" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Tipo" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Estado" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-semibold text-gray-700", children: "Acciones" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: assets.map((asset) => (_jsxs("tr", { className: "hover:bg-gray-50", children: [_jsx("td", { className: "px-6 py-4 text-sm", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: () => handleViewAssetDetails(asset), className: "text-primary-600 hover:text-primary-900", title: "Ver detalles", children: _jsx(Eye, { size: 18 }) }), _jsx("span", { className: "text-gray-900", children: asset.internal_id })] }) }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: asset.brand }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: asset.model }), _jsx("td", { className: "px-6 py-4 text-sm text-gray-900", children: asset.asset_type }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsx("span", { className: "px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800", children: asset.status }) }), _jsxs("td", { className: "px-6 py-4 text-sm flex gap-3", children: [_jsx("button", { onClick: () => handleOpenModal(asset), className: "text-primary-600 hover:text-primary-900", title: "Editar", children: _jsx(Edit2, { size: 18 }) }), _jsx("button", { onClick: () => handleDeleteClick(asset), className: "text-red-600 hover:text-red-900", title: "Eliminar", children: _jsx(Trash2, { size: 18 }) })] })] }, asset.id))) })] }) })), !loading && assets.length > 0 && (_jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Mostrando ", (pagination.currentPage - 1) * pagination.pageSize + 1, " a", ' ', Math.min(pagination.currentPage * pagination.pageSize, pagination.total), " de", ' ', pagination.total, " activos"] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => loadAssets(pagination.currentPage - 1), disabled: pagination.currentPage === 1, className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Anterior" }), _jsx("div", { className: "flex items-center gap-1", children: Array.from({ length: Math.ceil(pagination.total / pagination.pageSize) }, (_, i) => i + 1).map((page) => (_jsx("button", { onClick: () => loadAssets(page), className: `px-3 py-2 rounded-md text-sm font-medium ${pagination.currentPage === page
                                                ? 'bg-primary-500 text-white'
                                                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`, children: page }, page))) }), _jsx("button", { onClick: () => loadAssets(pagination.currentPage + 1), disabled: pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize), className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Siguiente" })] })] }))] }), _jsx(Modal, { isOpen: showModal, onClose: handleCloseModal, title: editingAsset ? 'Editar Activo' : 'Nuevo Activo', size: "lg", children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 max-h-96 overflow-y-auto pr-4", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["ID Interno ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.internal_id, onChange: (e) => setFormData({ ...formData, internal_id: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "AST-001" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Tipo ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("select", { required: true, value: formData.asset_type, onChange: (e) => setFormData({ ...formData, asset_type: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", children: [_jsx("option", { value: "", children: "Seleccionar tipo..." }), _jsx("option", { value: AssetType.LAPTOP, children: "Laptop" }), _jsx("option", { value: AssetType.DESKTOP, children: "Desktop" }), _jsx("option", { value: AssetType.SERVIDOR, children: "Servidor" }), _jsx("option", { value: AssetType.MONITOR, children: "Monitor" }), _jsx("option", { value: AssetType.PRINTER, children: "Impresora" }), _jsx("option", { value: AssetType.TELEFONO, children: "Tel\u00E9fono" }), _jsx("option", { value: AssetType.TABLET, children: "Tablet" }), _jsx("option", { value: AssetType.ROUTER, children: "Router" }), _jsx("option", { value: AssetType.SWITCH, children: "Switch" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Marca ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.brand, onChange: (e) => setFormData({ ...formData, brand: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Dell" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Modelo ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.model, onChange: (e) => setFormData({ ...formData, model: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "XPS 13" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Serie ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.serial_number, onChange: (e) => setFormData({ ...formData, serial_number: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "ABC123XYZ" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Etiqueta ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.asset_tag, onChange: (e) => setFormData({ ...formData, asset_tag: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "TAG-001" })] })] }), _jsxs("div", { className: "grid grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Fecha Compra ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "date", required: true, value: formData.purchase_date, onChange: (e) => setFormData({ ...formData, purchase_date: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Garant\u00EDa Inicio ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "date", required: true, value: formData.warranty_start, onChange: (e) => setFormData({ ...formData, warranty_start: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Garant\u00EDa Fin ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "date", required: true, value: formData.warranty_end, onChange: (e) => setFormData({ ...formData, warranty_end: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Costo ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "number", required: true, step: "0.01", min: "0", value: formData.acquisition_cost, onChange: (e) => setFormData({ ...formData, acquisition_cost: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "1500.00" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Centro Costo ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.cost_center, onChange: (e) => setFormData({ ...formData, cost_center: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "CC001" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Proveedor ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.vendor, onChange: (e) => setFormData({ ...formData, vendor: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Distribuidor" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Propietario ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.owner, onChange: (e) => setFormData({ ...formData, owner: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Nombre" })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Ubicaci\u00F3n ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("button", { type: "button", onClick: () => setShowLocationModal(true), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-left bg-white", children: selectedLocation
                                        ? `${selectedLocation.building} - ${selectedLocation.floor} - ${selectedLocation.area}`
                                        : 'Seleccionar ubicación...' })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Usuario ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("button", { type: "button", onClick: () => setShowUserModal(true), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-left bg-white", children: selectedUser
                                        ? `${selectedUser.first_name} ${selectedUser.last_name} (${selectedUser.email})`
                                        : 'Seleccionar usuario...' })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "N\u00FAmero Parte" }), _jsx("input", { type: "text", value: formData.part_number, onChange: (e) => setFormData({ ...formData, part_number: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Opcional" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "RFID/QR" }), _jsx("input", { type: "text", value: formData.rfid_qr, onChange: (e) => setFormData({ ...formData, rfid_qr: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Opcional" })] })] }), _jsxs("div", { className: "flex gap-2 justify-end pt-4 border-t", children: [_jsx(Button, { variant: "secondary", onClick: handleCloseModal, type: "button", disabled: submitting, children: "Cancelar" }), _jsx(Button, { variant: "primary", type: "submit", disabled: submitting, children: submitting ? 'Guardando...' : editingAsset ? 'Actualizar' : 'Crear' })] })] }) }), _jsx(Modal, { isOpen: showLocationModal, onClose: () => setShowLocationModal(false), title: "Seleccionar Ubicaci\u00F3n", size: "md", children: _jsxs("div", { className: "space-y-4", children: [_jsx("div", { children: _jsx("input", { type: "text", placeholder: "Buscar ubicaci\u00F3n...", value: locationSearch, onChange: (e) => setLocationSearch(e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" }) }), _jsx("div", { className: "space-y-2 max-h-64 overflow-y-auto", children: filteredLocations.length === 0 ? (_jsx("p", { className: "text-center text-gray-500 py-4", children: "No hay ubicaciones" })) : (filteredLocations.map((loc) => (_jsxs("button", { onClick: () => {
                                    setSelectedLocation(loc);
                                    setShowLocationModal(false);
                                }, className: "w-full p-3 text-left border border-gray-300 rounded-md hover:bg-primary-50 hover:border-primary-500 transition", children: [_jsx("div", { className: "font-medium", children: loc.building }), _jsxs("div", { className: "text-sm text-gray-600", children: ["Piso ", loc.floor, " - ", loc.area] })] }, loc.id)))) })] }) }), _jsx(Modal, { isOpen: showUserModal, onClose: () => setShowUserModal(false), title: "Seleccionar Usuario", size: "md", children: _jsxs("div", { className: "space-y-4", children: [_jsx("div", { children: _jsx("input", { type: "text", placeholder: "Buscar usuario...", value: userSearch, onChange: (e) => setUserSearch(e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" }) }), _jsx("div", { className: "space-y-2 max-h-64 overflow-y-auto", children: filteredUsers.length === 0 ? (_jsx("p", { className: "text-center text-gray-500 py-4", children: "No hay usuarios" })) : (filteredUsers.map((user) => (_jsxs("button", { onClick: () => {
                                    setSelectedUser(user);
                                    setShowUserModal(false);
                                }, className: "w-full p-3 text-left border border-gray-300 rounded-md hover:bg-primary-50 hover:border-primary-500 transition", children: [_jsxs("div", { className: "font-medium", children: [user.first_name, " ", user.last_name] }), _jsx("div", { className: "text-sm text-gray-600", children: user.email }), _jsx("div", { className: "text-sm text-gray-500", children: user.department })] }, user.id)))) })] }) }), _jsx(Modal, { isOpen: showUserAssetsModal, onClose: () => {
                    setShowUserAssetsModal(false);
                    setSelectedUser(null);
                    setUserAssets([]);
                }, title: selectedUser ? `Activos de ${selectedUser.first_name} ${selectedUser.last_name}` : 'Activos', size: "lg", children: _jsx("div", { className: "space-y-4", children: userAssets.length === 0 ? (_jsx("p", { className: "text-center text-gray-500 py-4", children: "Este usuario no tiene activos asignados" })) : (_jsx("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: userAssets.map((asset) => (_jsxs("div", { className: "p-3 border border-gray-300 rounded-md bg-gray-50", children: [_jsx("div", { className: "font-medium", children: asset.internal_id }), _jsxs("div", { className: "text-sm text-gray-600", children: [asset.brand, " ", asset.model] }), _jsxs("div", { className: "text-sm text-gray-500", children: ["Tipo: ", asset.asset_type, " | Estado: ", asset.status] })] }, asset.id))) })) }) }), showAssetDetailsModal && selectedAsset && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4", onClick: () => setShowAssetDetailsModal(false), children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "bg-primary-50 px-6 py-4 border-b border-primary-200 flex items-center justify-between", children: [_jsx("h2", { className: "text-2xl font-bold text-primary-900", children: "Detalles del Activo" }), _jsx("button", { onClick: () => setShowAssetDetailsModal(false), className: "text-gray-400 hover:text-gray-600", children: _jsx(X, { size: 24 }) })] }), _jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Informaci\u00F3n B\u00E1sica" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "ID Interno" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.internal_id })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Tipo de Activo" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.asset_type })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Marca" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.brand })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Modelo" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.model })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Estado" }), _jsxs("select", { value: selectedAsset.status || '', onChange: (e) => {
                                                                const newAsset = { ...selectedAsset, status: e.target.value };
                                                                setSelectedAsset(newAsset);
                                                            }, className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white", children: [_jsx("option", { value: "", children: "Seleccionar estado" }), _jsx("option", { value: AssetStatus.ACTIVO, children: AssetStatus.ACTIVO }), _jsx("option", { value: AssetStatus.EN_REPARACION, children: AssetStatus.EN_REPARACION }), _jsx("option", { value: AssetStatus.EN_INVENTARIO, children: AssetStatus.EN_INVENTARIO }), _jsx("option", { value: AssetStatus.BAJA, children: AssetStatus.BAJA })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "N\u00FAmero de Serie" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.serial_number })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Identificaci\u00F3n" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Etiqueta de Activo" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.asset_tag || '-' })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Parte N\u00FAmero" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.part_number || '-' })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "RFID/QR" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.rfid_qr || '-' })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Informaci\u00F3n Financiera" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Costo de Adquisici\u00F3n" }), _jsxs("p", { className: "text-base text-gray-900", children: ["$", selectedAsset.acquisition_cost?.toFixed(2) || '-'] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Centro de Costo" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.cost_center || '-' })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Proveedor" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.vendor || '-' })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Propietario" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.owner || '-' })] })] })] }), _jsxs("div", { className: "bg-blue-50 p-4 rounded-md border border-blue-200", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Ubicaci\u00F3n y Asignaci\u00F3n" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Ubicaci\u00F3n" }), _jsxs("select", { value: selectedAsset.location_id || '', onChange: (e) => {
                                                                const newAsset = { ...selectedAsset, location_id: parseInt(e.target.value) };
                                                                setSelectedAsset(newAsset);
                                                            }, className: "w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white", children: [_jsx("option", { value: "", children: "Seleccionar ubicaci\u00F3n" }), locations.map(loc => (_jsxs("option", { value: loc.id, children: [loc.building, " - ", loc.floor, " - ", loc.area] }, loc.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Usuario Asignado" }), _jsxs("select", { value: selectedAsset.assigned_user_id || '', onChange: (e) => {
                                                                const newAsset = { ...selectedAsset, assigned_user_id: e.target.value ? parseInt(e.target.value) : undefined };
                                                                setSelectedAsset(newAsset);
                                                            }, className: "w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white", children: [_jsx("option", { value: "", children: "Sin asignar" }), users.map(user => (_jsxs("option", { value: user.id, children: [user.first_name, " ", user.last_name] }, user.id)))] })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: "Garant\u00EDa" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Inicio de Garant\u00EDa" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.warranty_start || '-' })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Fin de Garant\u00EDa" }), _jsx("p", { className: "text-base text-gray-900", children: selectedAsset.warranty_end || '-' })] })] })] }), _jsxs("div", { className: "bg-gray-50 p-4 rounded-md", children: [_jsx("h3", { className: "text-sm font-semibold text-gray-900 mb-3", children: "Informaci\u00F3n de Auditor\u00EDa" }), _jsxs("div", { className: "grid grid-cols-2 gap-4 text-sm text-gray-600", children: [_jsxs("div", { children: [_jsx("label", { className: "font-medium", children: "Creado:" }), " ", new Date(selectedAsset.created_at).toLocaleString('es-ES')] }), _jsxs("div", { children: [_jsx("label", { className: "font-medium", children: "Actualizado:" }), " ", new Date(selectedAsset.updated_at).toLocaleString('es-ES')] })] })] })] }), _jsxs("div", { className: "bg-gray-50 px-6 py-4 border-t border-gray-200 flex gap-3 justify-end", children: [_jsx("button", { onClick: handleSaveQuickChanges, disabled: submitting, className: "px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50", children: submitting ? 'Guardando...' : 'Guardar cambios' }), _jsx("button", { onClick: () => {
                                        setShowAssetDetailsModal(false);
                                        handleOpenModal(selectedAsset);
                                    }, className: "px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors", children: "Editar completo" }), _jsx("button", { onClick: () => setShowAssetDetailsModal(false), className: "px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors", children: "Cerrar" })] })] }) })), showDeleteConfirmModal && assetToDelete && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4", onClick: () => setShowDeleteConfirmModal(false), children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-md w-full", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "bg-red-50 px-6 py-4 border-b border-red-200 flex items-center justify-between", children: [_jsx("h2", { className: "text-2xl font-bold text-red-900", children: "Confirmar Eliminaci\u00F3n" }), _jsx("button", { onClick: () => setShowDeleteConfirmModal(false), className: "text-gray-400 hover:text-gray-600", children: _jsx(X, { size: 24 }) })] }), _jsxs("div", { className: "p-6 space-y-4", children: [_jsxs("div", { className: "bg-red-50 p-4 rounded-md border border-red-200", children: [_jsx("p", { className: "text-sm text-red-900", children: _jsx("strong", { children: "Est\u00E1s a punto de eliminar el activo:" }) }), _jsx("p", { className: "text-lg font-semibold text-red-900 mt-2", children: assetToDelete.internal_id }), _jsxs("p", { className: "text-sm text-red-800 mt-1", children: [assetToDelete.brand, " ", assetToDelete.model] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Confirmar ID del Activo" }), _jsx("p", { className: "text-xs text-gray-600 mb-2", children: "Escribe el ID del activo para confirmar la eliminaci\u00F3n" }), _jsx("input", { type: "text", value: deleteConfirmData.assetName, onChange: (e) => setDeleteConfirmData({ ...deleteConfirmData, assetName: e.target.value }), placeholder: assetToDelete.internal_id, className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Motivo de Eliminaci\u00F3n" }), _jsx("textarea", { value: deleteConfirmData.reason, onChange: (e) => setDeleteConfirmData({ ...deleteConfirmData, reason: e.target.value }), placeholder: "Ej: Activo da\u00F1ado, fuera de servicio, retirado de inventario...", className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500", rows: 3 })] })] }), _jsxs("div", { className: "bg-gray-50 px-6 py-4 border-t border-gray-200 flex gap-3 justify-end", children: [_jsx("button", { onClick: () => setShowDeleteConfirmModal(false), className: "px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors", children: "Cancelar" }), _jsx("button", { onClick: handleConfirmDelete, disabled: submitting || !deleteConfirmData.assetName || !deleteConfirmData.reason, className: "px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: submitting ? 'Eliminando...' : 'Eliminar Activo' })] })] }) }))] }));
};
