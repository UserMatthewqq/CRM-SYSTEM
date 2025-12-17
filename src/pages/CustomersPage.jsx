import { useState, useEffect } from 'react';
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from '../api';
import '../styles/customers.css';

export default function CustomersPage() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [error, setError] = useState('');
    
    const [form, setForm] = useState({
        name: '',
        company: '',
        email: '',
        phone: '',
        notes: ''
    });

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        setLoading(true);
        try {
            const data = await fetchCustomers();
            setCustomers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (customer = null) => {
        if (customer) {
            setEditingCustomer(customer);
            setForm({
                name: customer.name,
                company: customer.company,
                email: customer.email || '',
                phone: customer.phone || '',
                notes: customer.notes || ''
            });
        } else {
            setEditingCustomer(null);
            setForm({ name: '', company: '', email: '', phone: '', notes: '' });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCustomer(null);
        setForm({ name: '', company: '', email: '', phone: '', notes: '' });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (editingCustomer) {
                await updateCustomer(editingCustomer.id, form);
            } else {
                await createCustomer(form);
            }
            handleCloseModal();
            loadCustomers();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Удалить клиента?')) {
            try {
                await deleteCustomer(id);
                loadCustomers();
            } catch (err) {
                setError(err.message);
            }
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    if (loading) return <div className="loading">⏳ Загрузка клиентов...</div>;

    return (
        <div className="customers-page">
            <div className="page-header">
                <h1>👥 Клиенты</h1>
                <button className="btn-add" onClick={() => handleOpenModal()}>
                    ➕ Добавить клиента
                </button>
            </div>

            {error && <div className="error-banner">{error}</div>}

            <div className="customers-grid">
                {customers.length === 0 ? (
                    <div className="empty-state">
                        <p>Нет клиентов</p>
                        <button onClick={() => handleOpenModal()}>Добавить первого клиента</button>
                    </div>
                ) : (
                    customers.map(customer => (
                        <div key={customer.id} className="customer-card">
                            <div className="customer-header">
                                <h3>{customer.name}</h3>
                                <div className="customer-actions">
                                    <button 
                                        className="btn-edit"
                                        onClick={() => handleOpenModal(customer)}
                                    >
                                        ✏️
                                    </button>
                                    <button 
                                        className="btn-delete"
                                        onClick={() => handleDelete(customer.id)}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            <div className="customer-info">
                                <p><strong>🏢 Компания:</strong> {customer.company}</p>
                                {customer.email && (
                                    <p><strong>📧 Email:</strong> {customer.email}</p>
                                )}
                                {customer.phone && (
                                    <p><strong>📞 Телефон:</strong> {customer.phone}</p>
                                )}
                                {customer.notes && (
                                    <p className="notes"><strong>📝 Заметки:</strong> {customer.notes}</p>
                                )}
                            </div>

                            <div className="customer-footer">
                                <small>Добавлен: {new Date(customer.createdAt).toLocaleDateString('ru-RU')}</small>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingCustomer ? '✏️ Редактировать клиента' : '➕ Новый клиент'}</h2>
                            <button className="btn-close" onClick={handleCloseModal}>✕</button>
                        </div>

                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-grid-modal">
                                    <div className="form-group">
                                        <label>Имя *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Компания *</label>
                                        <input
                                            type="text"
                                            name="company"
                                            value={form.company}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Телефон</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="form-group full">
                                        <label>Заметки</label>
                                        <textarea
                                            name="notes"
                                            value={form.notes}
                                            onChange={handleChange}
                                            rows="4"
                                        />
                                    </div>
                                </div>

                                <div className="modal-actions">
                                    <button type="submit" className="btn btn-primary">
                                        ✓ Сохранить
                                    </button>
                                    <button 
                                        type="button" 
                                        className="btn btn-secondary"
                                        onClick={handleCloseModal}
                                    >
                                        ✕ Отмена
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}