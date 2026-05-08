import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

function RegisterPage() {
    const [formData, setFormData] = useState({ 
        email: '', 
        first_name: '', 
        last_name: '', 
        password: '', 
        role: 'user' 
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await api.register(formData);
            setSuccess('Регистрация успешна! Теперь вы можете войти.');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Ошибка регистрации');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h2>Регистрация</h2>
                {error && <div className="error">{error}</div>}
                {success && <div style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981', padding: 8, borderRadius: 8, marginBottom: 16, textAlign: 'center' }}>{success}</div>}
                <form onSubmit={handleSubmit}>
                    <input 
                        type="email" 
                        placeholder="Email" 
                        value={formData.email} 
                        onChange={e => setFormData({...formData, email: e.target.value})} 
                        required 
                    />
                    <input 
                        type="text" 
                        placeholder="Имя" 
                        value={formData.first_name} 
                        onChange={e => setFormData({...formData, first_name: e.target.value})} 
                        required 
                    />
                    <input 
                        type="text" 
                        placeholder="Фамилия" 
                        value={formData.last_name} 
                        onChange={e => setFormData({...formData, last_name: e.target.value})} 
                        required 
                    />
                    <input 
                        type="password" 
                        placeholder="Пароль" 
                        value={formData.password} 
                        onChange={e => setFormData({...formData, password: e.target.value})} 
                        required 
                    />
                    
                    <label style={{ marginBottom: 5, fontSize: 14, color: '#94a3b8' }}>Выберите роль:</label>
                    <select 
                        value={formData.role} 
                        onChange={e => setFormData({...formData, role: e.target.value})}
                        style={{ marginBottom: 10 }}
                    >
                        <option value="user">👤 Пользователь (только просмотр)</option>
                        <option value="seller">🛒 Продавец (может добавлять/редактировать товары)</option>
                        <option value="admin">👑 Администратор (полный доступ)</option>
                    </select>
                    
                    <button type="submit">Зарегистрироваться</button>
                </form>
                <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
            </div>
        </div>
    );
}

export default RegisterPage;
