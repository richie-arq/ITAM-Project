import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { locationsAPI } from '../services/api';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Edit2, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
export const Locations = () => {
    const [locations, setLocations] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 20 });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingLocation, setEditingLocation] = useState(null);
    const [formData, setFormData] = useState({
        building: '',
        floor: '',
        area: '',
        description: '',
    });
    const loadLocations = async (page) => {
        setLoading(true);
        try {
            const offset = (page - 1) * pagination.pageSize;
            const data = await locationsAPI.getAll(pagination.pageSize, offset);
            if (data) {
                setLocations(data.data);
                setPagination({ ...pagination, total: data.total, currentPage: page });
            }
        }
        catch (error) {
            toast.error('Error al cargar ubicaciones');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadLocations(1);
    }, []);
    const resetForm = () => {
        setFormData({ building: '', floor: '', area: '', description: '' });
    };
    const handleOpenModal = (location) => {
        if (location) {
            setEditingLocation(location);
            setFormData({
                building: location.building,
                floor: location.floor,
                area: location.area,
                description: location.description || '',
            });
        }
        else {
            setEditingLocation(null);
            resetForm();
        }
        setShowModal(true);
    };
    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingLocation) {
                await locationsAPI.update(editingLocation.id, formData);
                toast.success('Ubicación actualizada exitosamente');
            }
            else {
                await locationsAPI.create(formData);
                toast.success('Ubicación creada exitosamente');
            }
            handleCloseModal();
            loadLocations(1);
        }
        catch (error) {
            toast.error(editingLocation ? 'Error al actualizar ubicación' : 'Error al crear ubicación');
            console.error(error);
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de que desea eliminar esta ubicación?')) {
            try {
                await locationsAPI.delete(id);
                toast.success('Ubicación eliminada exitosamente');
                loadLocations(pagination.currentPage);
            }
            catch (error) {
                toast.error('Error al eliminar ubicación');
            }
        }
    };
    const columns = [
        { key: 'building', label: 'Edificio' },
        { key: 'floor', label: 'Piso' },
        { key: 'area', label: 'Área' },
        { key: 'description', label: 'Descripción' },
    ];
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Ubicaciones" }), _jsxs(Button, { variant: "primary", onClick: () => handleOpenModal(), children: [_jsx(Plus, { size: 20 }), "Nueva Ubicaci\u00F3n"] })] }), _jsx(Table, { columns: columns, data: locations.map(loc => ({
                    building: loc.building,
                    floor: loc.floor,
                    area: loc.area,
                    description: loc.description || '-',
                })), actions: (row) => {
                    const location = locations.find(l => l.building === row.building);
                    return location ? (_jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleOpenModal(location), className: "p-2 hover:bg-gray-100 rounded", children: _jsx(Edit2, { size: 16, className: "text-blue-600" }) }), _jsx("button", { onClick: () => handleDelete(location.id), className: "p-2 hover:bg-gray-100 rounded", children: _jsx(Trash2, { size: 16, className: "text-red-600" }) })] })) : null;
                }, total: pagination.total, currentPage: pagination.currentPage, pageSize: pagination.pageSize, onPageChange: loadLocations, loading: loading }), _jsx(Modal, { isOpen: showModal, onClose: handleCloseModal, title: editingLocation ? 'Editar Ubicación' : 'Nueva Ubicación', children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Edificio ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.building, onChange: (e) => setFormData({ ...formData, building: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Building A" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Piso ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.floor, onChange: (e) => setFormData({ ...formData, floor: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "1" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["\u00C1rea ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.area, onChange: (e) => setFormData({ ...formData, area: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "IT Department" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Descripci\u00F3n" }), _jsx("textarea", { value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Descripci\u00F3n opcional...", rows: 3 })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx(Button, { variant: "secondary", onClick: handleCloseModal, type: "button", disabled: submitting, children: "Cancelar" }), _jsx(Button, { variant: "primary", type: "submit", disabled: submitting, children: submitting ? 'Guardando...' : editingLocation ? 'Actualizar' : 'Crear' })] })] }) })] }));
};
