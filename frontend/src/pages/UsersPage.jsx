import React, { useState, useEffect } from 'react';
import { api } from '../api';

function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadUsers(); }, []);

    const loadUsers = async () => {
        try {
            const data = await api.getUsers();
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Удалить пользователя?')) {
            await api.deleteUser(id);
            loadUsers();
        }
    };

    if (loading) return <div className="loading">Загрузка...</div>;

    return (
        <div>
            <div className="page-header"><h1>Пользователи</h1></div>
            <table style={{ width: '100%', background: '#1e293b', borderRadius: 12, overflow: 'hidden' }}>
                <thead><tr style={{ background: 'rgba(0,0,0,0.2)' }}><th style={{ padding: 12 }}>Email</th><th>Имя</th><th>Фамилия</th><th>Роль</th><th>Действия</th></tr></thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.id} style={{ borderBottom: '1px solid #334155' }}>
                            <td style={{ padding: 12 }}>{u.email}</td>
                            <td style={{ padding: 12 }}>{u.first_name}</td>
                            <td style={{ padding: 12 }}>{u.last_name}</td>
                            <td style={{ padding: 12 }}><span style={{ padding: '2px 8px', borderRadius: 20, background: u.role === 'admin' ? '#ef4444' : u.role === 'seller' ? '#6366f1' : '#10b981' }}>{u.role}</span></td>
                            <td style={{ padding: 12 }}><button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id)}>Удалить</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default UsersPage;
