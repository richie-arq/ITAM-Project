import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { usersAPI } from '../services/api';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Edit2, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
export const Users = () => {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 20 });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        department: '',
        cost_center: '',
    });
    const loadUsers = async (page) => {
        setLoading(true);
        try {
            const offset = (page - 1) * pagination.pageSize;
            const data = await usersAPI.getAll(pagination.pageSize, offset);
            if (data) {
                setUsers(data.data);
                setPagination({ ...pagination, total: data.total, currentPage: page });
            }
        }
        catch (error) {
            toast.error('Error al cargar usuarios');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadUsers(1);
    }, []);
    const resetForm = () => {
        setFormData({
            first_name: '',
            last_name: '',
            email: '',
            department: '',
            cost_center: '',
        });
    };
    const handleOpenModal = (user) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                department: user.department,
                cost_center: user.cost_center,
            });
        }
        else {
            setEditingUser(null);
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
            if (editingUser) {
                await usersAPI.update(editingUser.id, formData);
                toast.success('Usuario actualizado exitosamente');
            }
            else {
                await usersAPI.create(formData);
                toast.success('Usuario creado exitosamente');
            }
            handleCloseModal();
            loadUsers(1);
        }
        catch (error) {
            toast.error(editingUser ? 'Error al actualizar usuario' : 'Error al crear usuario');
            console.error(error);
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de que desea eliminar este usuario?')) {
            try {
                await usersAPI.delete(id);
                toast.success('Usuario eliminado exitosamente');
                loadUsers(pagination.currentPage);
            }
            catch (error) {
                toast.error('Error al eliminar usuario');
            }
        }
    };
    const columns = [
        { key: 'first_name', label: 'Nombre' },
        { key: 'last_name', label: 'Apellido' },
        { key: 'email', label: 'Email' },
        { key: 'department', label: 'Departamento' },
        { key: 'cost_center', label: 'Centro de Costo' },
    ];
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Usuarios" }), _jsxs(Button, { variant: "primary", onClick: () => handleOpenModal(), children: [_jsx(Plus, { size: 20 }), "Nuevo Usuario"] })] }), _jsx(Table, { columns: columns, data: users.map(user => ({
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    department: user.department,
                    cost_center: user.cost_center,
                })), actions: (row) => {
                    const user = users.find(u => u.email === row.email);
                    return user ? (_jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleOpenModal(user), className: "p-2 hover:bg-gray-100 rounded", children: _jsx(Edit2, { size: 16, className: "text-blue-600" }) }), _jsx("button", { onClick: () => handleDelete(user.id), className: "p-2 hover:bg-gray-100 rounded", children: _jsx(Trash2, { size: 16, className: "text-red-600" }) })] })) : null;
                }, total: pagination.total, currentPage: pagination.currentPage, pageSize: pagination.pageSize, onPageChange: loadUsers, loading: loading }), _jsx(Modal, { isOpen: showModal, onClose: handleCloseModal, title: editingUser ? 'Editar Usuario' : 'Nuevo Usuario', children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Nombre ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.first_name, onChange: (e) => setFormData({ ...formData, first_name: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Juan" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Apellido ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.last_name, onChange: (e) => setFormData({ ...formData, last_name: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "P\u00E9rez" })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Email ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "email", required: true, value: formData.email, onChange: (e) => setFormData({ ...formData, email: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "juan@example.com" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Departamento ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.department, onChange: (e) => setFormData({ ...formData, department: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "IT" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: ["Centro de Costo ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "text", required: true, value: formData.cost_center, onChange: (e) => setFormData({ ...formData, cost_center: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "CC-001" })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx(Button, { variant: "secondary", onClick: handleCloseModal, type: "button", disabled: submitting, children: "Cancelar" }), _jsx(Button, { variant: "primary", type: "submit", disabled: submitting, children: submitting ? 'Guardando...' : editingUser ? 'Actualizar' : 'Crear' })] })] }) })] }));
};
