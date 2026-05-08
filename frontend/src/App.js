import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { api } from './api';
import ProductsPage from './pages/ProductsPage';
import UsersPage from './pages/UsersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './index.scss';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('accessToken'));
    const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || '');
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (isAuthenticated) {
            api.getMe().then(userData => {
                setUser(userData);
                setUserRole(userData.role);
                localStorage.setItem('userRole', userData.role);
            }).catch(() => handleLogout());
        }
    }, [isAuthenticated]);

    const handleLogout = () => {
        localStorage.clear();
        setIsAuthenticated(false);
        setUser(null);
        setUserRole('');
        window.location.href = '/login';
    };

    if (!isAuthenticated) {
        return (
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </BrowserRouter>
        );
    }

    return (
        <BrowserRouter>
            <div className="app">
                <header className="header">
                    <div className="header__container">
                        <Link to="/products" className="header__logo">🛒 Shop</Link>
                        <nav className="header__nav">
                            <Link to="/products" className="header__link">Товары</Link>
                            {userRole === 'admin' && <Link to="/users" className="header__link">Пользователи</Link>}
                        </nav>
                        <div className="header__user">
                            <span>{user?.first_name} {user?.last_name}</span>
                            <span className="header__role">({userRole})</span>
                            <button onClick={handleLogout} className="header__logout">Выйти</button>
                        </div>
                    </div>
                </header>
                <main className="main">
                    <Routes>
                        <Route path="/products" element={<ProductsPage userRole={userRole} />} />
                        <Route path="/users" element={userRole === 'admin' ? <UsersPage /> : <Navigate to="/products" />} />
                        <Route path="*" element={<Navigate to="/products" />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
