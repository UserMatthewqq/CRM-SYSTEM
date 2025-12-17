import { useState, useEffect } from 'react';
import { createOrder, fetchOrders, deleteOrder } from '../api';

export default function AddOrder({ onOrderAdded }) {
    const [form, setForm] = useState({
        name: '',
        company: '',
        status: 'Входящие',
        price: '',
        date: '',
        email: '',
        phone: '',
        comment: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const load = async () => {
        try {
            const data = await fetchOrders();
            setOrders(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        load(); 
    }, []);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (window.confirm("Удалить заказ?")) {
            await deleteOrder(id);
            load();
        }
    };

    const handleCardClick = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
        load(); // Перезагружаем при закрытии модала
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!form.name || !form.company) {
            setError('Заполните обязательные поля');
            return;
        }

        const parts = [];
        if (form.name) parts.push(`NAME: ${form.name}`);
        if (form.company) parts.push(`COMPANY: ${form.company}`);
        if (form.status) parts.push(`STATUS: ${form.status}`);
        if (form.price) parts.push(`PRICE: ${form.price}`);
        if (form.date) parts.push(`DATE: ${form.date}`);
        if (form.email) parts.push(`EMAIL: ${form.email}`);
        if (form.phone) parts.push(`PHONE: ${form.phone}`);
        if (form.comment) parts.push(`COMMENT: ${form.comment}`);

        const rawString = parts.join(' ');

        try {
            await createOrder(rawString);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
            setForm({ 
                name: '', company: '', status: 'Входящие', 
                price: '', date: '', email: '', phone: '', comment: '' 
            });
            if (onOrderAdded) onOrderAdded();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Группировка по статусам
    const columns = {
        "Входящие": [],
        "На согласовании": [],
        "В работе": [],
        "Выполнено": []
    };

    orders.forEach(o => {
        const statusKey = Object.keys(columns).find(k => k.toLowerCase() === o.status.toLowerCase()) || "Входящие";
        columns[statusKey].push(o);
    });

    if (loading) return <div className="loading">⏳ Загрузка заказов...</div>;

    return (
        <>
            <div className="dashboard">
                {Object.entries(columns).map(([status, items]) => (
                    <div key={status} className="kanban-column">
                        <div className="column-header">
                            <h3>{status}</h3>
                            <span className="count">{items.length}</span>
                        </div>
                        <div className="column-content">
                            {items.length === 0 ? (
                                <div className="empty-column">Нет заказов</div>
                            ) : (
                                items.map(order => (
                                    <div 
                                        key={order.id} 
                                        className="order-card"
                                        onClick={() => handleCardClick(order)}
                                    >
                                        <div className="card-header">
                                            <span className="order-name">{order.name || "Без названия"}</span>
                                            <button 
                                                className="btn-delete"
                                                onClick={(e) => handleDelete(order.id, e)}
                                                title="Удалить"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                        
                                        <div className="company-name">🏢 {order.company}</div>
 {

 order.priceFormatted && ( 
 <div className="order-details"> 
 <div className="detail-row"> 
 <span className="label">Цена:</span> 
 <span className="price">{order.priceFormatted}</span> 
 </div> 
 </div> 
 ) 
 }
 {

 order.dateFormatted && ( 
 <div className="order-details"> 
 <div className="detail-row"> 
 <span className="label">Дата:</span> 
 <span className="date">{order.dateFormatted}</span> 
 </div> 
 </div> 
 ) 
 }
 {

 order.contacts && ( 
 <div className="contacts"> 
 <span className="label">📧</span> 
 <span className="contact-text">{order.contacts}</span> 
 </div> 
 ) 
 }
 {

 order.comment && ( 
 <div className="comment-preview"> 
 📝 {order.comment.substring(0, 50)} 
 {order.comment.length > 50 ? '...' : ''} 
 </div> 
 ) 
 }
 
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="add-order-container">
                <div className="add-order-form">
                    <h2>➕ Создание нового заказа</h2>
                    
                    {success && <div className="success-message">✓ Заказ успешно создан!</div>}
                    {error && <div className="error-message">✕ {error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Название заказа *</label>
                                <input 
                                    name="name" 
                                    placeholder="Например: Веб-сайт для компании" 
                                    value={form.name} 
                                    onChange={handleChange} 
                                    required 
                                />
                            </div>

                            <div className="form-group">
                                <label>Компания *</label>
                                <input 
                                    name="company" 
                                    placeholder="Название компании" 
                                    value={form.company} 
                                    onChange={handleChange} 
                                    required 
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Статус</label>
                                <select name="status" value={form.status} onChange={handleChange}>
                                    <option>Входящие</option>
                                    <option>На согласовании</option>
                                    <option>В работе</option>
                                    <option>Выполнено</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Цена (₽)</label>
                                <input 
                                    name="price" 
                                    type="number" 
                                    placeholder="0.00" 
                                    value={form.price} 
                                    onChange={handleChange} 
                                />
                            </div>

                            <div className="form-group">
                                <label>Дата дедлайна</label>
                                <input 
                                    name="date" 
                                    type="date" 
                                    value={form.date} 
                                    onChange={handleChange} 
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input 
                                    name="email" 
                                    type="email" 
                                    placeholder="example@company.com" 
                                    value={form.email} 
                                    onChange={handleChange} 
                                />
                            </div>

                            <div className="form-group">
                                <label>Телефон</label>
                                <input 
                                    name="phone" 
                                    placeholder="+7 (999) 123-45-67" 
                                    value={form.phone} 
                                    onChange={handleChange} 
                                />
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label>Комментарий</label>
                            <textarea 
                                name="comment" 
                                placeholder="Дополнительная информация о заказе..." 
                                value={form.comment} 
                                onChange={handleChange} 
                                rows="4" 
                            />
                        </div>
                        
                        <div className="form-actions">
                            <button type="submit" className="btn btn-primary">
                                ✓ Создать заказ
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}