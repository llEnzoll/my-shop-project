import React, { useState, useEffect } from 'react';
import { api } from '../api';

function ProductsPage({ userRole }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({ name: '', category: '', description: '', price: '', stock: '' });
    const [error, setError] = useState('');

    console.log('🔍 ProductsPage получил userRole:', userRole);

    useEffect(() => { loadProducts(); }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const response = await api.getProducts();
            let productsData;
            if (response && typeof response === 'object') {
                if (Array.isArray(response)) {
                    productsData = response;
                } else if (response.data && Array.isArray(response.data)) {
                    productsData = response.data;
                } else {
                    productsData = [];
                }
            } else {
                productsData = [];
            }
            console.log('✅ Товаров загружено:', productsData.length);
            setProducts(productsData);
            setError('');
        } catch (err) {
            console.error('❌ Ошибка загрузки:', err);
            setError('Ошибка загрузки товаров');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        console.log('🗑️ Удаление товара:', id);
        if (window.confirm('Удалить товар?')) {
            try {
                await api.deleteProduct(id);
                console.log('✅ Товар удалён');
                await loadProducts();
            } catch (err) {
                console.error('❌ Ошибка удаления:', err.response?.data);
                alert('Ошибка удаления: ' + (err.response?.data?.error || 'Неизвестная ошибка'));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('📝 Сохранение товара:', formData);
        setError('');
        try {
            if (editingProduct) {
                console.log('✏️ Обновление товара ID:', editingProduct.id);
                await api.updateProduct(editingProduct.id, formData);
            } else {
                console.log('➕ Создание нового товара');
                await api.createProduct(formData);
            }
            setShowForm(false);
            setEditingProduct(null);
            setFormData({ name: '', category: '', description: '', price: '', stock: '' });
            await loadProducts();
            alert('Товар успешно сохранён');
        } catch (err) {
            console.error('❌ Ошибка сохранения:', err.response?.data);
            setError('Ошибка сохранения: ' + (err.response?.data?.error || err.message));
            alert('Ошибка сохранения товара');
        }
    };

    const handleEdit = (product) => {
        console.log('✏️ Редактирование товара:', product);
        setEditingProduct(product);
        setFormData(product);
        setShowForm(true);
    };

    if (loading) return <div className="loading">Загрузка...</div>;

    return (
        <div>
            <div className="page-header">
                <h1>Товары</h1>
                {(userRole === 'seller' || userRole === 'admin') && (
                    <button className="btn btn-primary" onClick={() => { 
                        console.log('🟢 Открытие формы добавления');
                        setEditingProduct(null); 
                        setFormData({ name: '', category: '', description: '', price: '', stock: '' }); 
                        setShowForm(true); 
                        setError(''); 
                    }}>+ Добавить</button>
                )}
            </div>
            
            {error && <div style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', padding: 12, borderRadius: 8, marginBottom: 16 }}>{error}</div>}
            
            {showForm && (
                <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, marginBottom: 24 }}>
                    <h3>{editingProduct ? 'Редактировать товар' : 'Новый товар'}</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <input placeholder="Название *" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required style={{ padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: 'white' }} />
                        <input placeholder="Категория *" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required style={{ padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: 'white' }} />
                        <textarea placeholder="Описание" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={2} style={{ padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: 'white' }} />
                        <input type="number" placeholder="Цена *" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required style={{ padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: 'white' }} />
                        <input type="number" placeholder="Количество" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} style={{ padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: 'white' }} />
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button type="submit" className="btn btn-primary">Сохранить</button>
                            <button type="button" className="btn" onClick={() => { setShowForm(false); setEditingProduct(null); setError(''); }} style={{ background: '#334155' }}>Отмена</button>
                        </div>
                    </form>
                </div>
            )}
            
            <div className="products-grid">
                {products.length === 0 ? (
                    <div className="empty">Нет товаров. Нажмите "+ Добавить" чтобы создать первый товар.</div>
                ) : (
                    products.map(p => (
                        <div key={p.id} className="product-card">
                            <img src={p.image || 'https://placehold.co/200x200?text=No+Image'} alt={p.name} className="product-card__image" />
                            <div className="product-card__content">
                                <h3 className="product-card__title">{p.name}</h3>
                                <p className="product-card__category">{p.category}</p>
                                <p className="product-card__description">{p.description}</p>
                                <div className="product-card__price">${p.price}</div>
                                {(userRole === 'seller' || userRole === 'admin') && (
                                    <div className="product-card__actions">
                                        <button className="btn btn-sm" onClick={() => handleEdit(p)}>Редактировать</button>
                                        {userRole === 'admin' && (
                                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>🗑️ Удалить</button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default ProductsPage;
