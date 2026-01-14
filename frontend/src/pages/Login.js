import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import toast from 'react-hot-toast';
export const Login = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        department: '',
        cost_center: '',
    });
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                }),
            });
            if (!response.ok) {
                throw new Error('Credenciales inválidas');
            }
            const data = await response.json();
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('user', JSON.stringify(data.user));
            toast.success('¡Bienvenido!');
            navigate('/');
        }
        catch (error) {
            toast.error('Error al iniciar sesión');
            console.error(error);
        }
        finally {
            setLoading(false);
        }
    };
    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    department: formData.department,
                    cost_center: formData.cost_center,
                }),
            });
            if (!response.ok) {
                throw new Error('Error al registrarse');
            }
            toast.success('Cuenta creada. Por favor inicia sesión');
            setIsLogin(true);
            setFormData({
                email: formData.email,
                password: '',
                first_name: '',
                last_name: '',
                department: '',
                cost_center: '',
            });
        }
        catch (error) {
            toast.error('Error al registrarse');
            console.error(error);
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white rounded-lg shadow-2xl w-full max-w-md p-8", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "IT Asset Management" }), _jsx("p", { className: "text-gray-600 mt-2", children: "Sistema de Gesti\u00F3n de Activos" })] }), _jsxs("form", { onSubmit: isLogin ? handleLogin : handleRegister, className: "space-y-4", children: [!isLogin && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Nombre" }), _jsx("input", { type: "text", required: !isLogin, value: formData.first_name, onChange: (e) => setFormData({ ...formData, first_name: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "Juan" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Apellido" }), _jsx("input", { type: "text", required: !isLogin, value: formData.last_name, onChange: (e) => setFormData({ ...formData, last_name: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "P\u00E9rez" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Departamento" }), _jsx("input", { type: "text", required: !isLogin, value: formData.department, onChange: (e) => setFormData({ ...formData, department: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "IT" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Centro de Costo" }), _jsx("input", { type: "text", required: !isLogin, value: formData.cost_center, onChange: (e) => setFormData({ ...formData, cost_center: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "CC-001" })] })] })), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Correo Electr\u00F3nico" }), _jsx("input", { type: "email", required: true, value: formData.email, onChange: (e) => setFormData({ ...formData, email: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "usuario@example.com" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Contrase\u00F1a" }), _jsx("input", { type: "password", required: true, minLength: 6, value: formData.password, onChange: (e) => setFormData({ ...formData, password: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500", placeholder: "M\u00EDnimo 6 caracteres" })] }), _jsx(Button, { variant: "primary", type: "submit", disabled: loading, className: "w-full", children: loading ? 'Procesando...' : isLogin ? 'Iniciar Sesión' : 'Registrarse' })] }), _jsx("div", { className: "mt-6 text-center", children: _jsxs("p", { className: "text-gray-600", children: [isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?', _jsx("button", { onClick: () => setIsLogin(!isLogin), className: "ml-2 text-primary-600 hover:text-primary-700 font-medium", children: isLogin ? 'Regístrate' : 'Inicia Sesión' })] }) }), isLogin && (_jsxs("div", { className: "mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700", children: [_jsx("p", { children: _jsx("strong", { children: "Demo:" }) }), _jsx("p", { children: "Email: admin@example.com" }), _jsx("p", { children: "Contrase\u00F1a: admin123" })] }))] }) }));
};
