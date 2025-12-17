import { useState } from 'react';
import { createOrder } from '../api';
import '../styles/add-order.css';

export default function AddOrderPage({ onOrderAdded }) {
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

    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setForm({
            name: '',
            company: '',
            status: 'Входящие',
            price: '',
            date: '',
            email: '',
            phone: '',
            comment: ''
        });
        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsLoading(true);

        // Валидация
        if (!form.name.trim() || !form.company.trim()) {
            setMessage('⚠️ Заполните название и компанию');
            setIsError(true);
            setIsLoading(false);
            return;
        }

        // Построение строки для парсера
        const parts = [];
        if (form.name) parts.push(`NAME: ${form.name}`);
        if (form.company) parts.push(`COMPANY: ${form.company}`);
        if (form.status) parts.push(`STATUS: ${form.status}`);
        if (form.price) parts.push(`PRICE: ${form.price}`);
        if (form.date) parts.push(`DATE: ${form.date}`);
        if (form.email) parts.push(`EMAIL: ${form.email}`);
        if (form.phone) parts.push(`PHONE: ${form.phone}`);
        if (form.comment) parts.push(`COMMENT: ${form.comment}`);

        try {
            await createOrder(parts.join(' '));
            setMessage('✓ Заказ успешно создан!');
            setIsError(false);
            
            // Очищаем форму и перенаправляем через 1.5 сек
            setTimeout(() => {
                handleReset();
                onOrderAdded?.();
            }, 1500);
        } catch (error) {
            setMessage(`✕ Ошибка: ${error.message}`);
            setIsError(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="add-order-page">
            <div className="page-header">
                <h1>➕ Создание нового заказа</h1>
                <p>Заполните информацию о заказе ниже</p>
            </div>

            <div className="form-container">
                {message && (
                    <div className={`message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Основная информация */}
                    <div className="form-section">
                        <h3>📋 Основная информация</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Название заказа *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Например: Разработка веб-сайта"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="form-group">
                                <label>Компания *</label>
                                <input
                                    type="text"
                                    name="company"
                                    value={form.company}
                                    onChange={handleChange}
                                    placeholder="Название компании"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Детали заказа */}
                    <div className="form-section">
                        <h3>💼 Детали заказа</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Статус</label>
                                <select 
                                    name="status" 
                                    value={form.status} 
                                    onChange={handleChange}
                                    disabled={isLoading}
                                >
                                    <option>Входящие</option>
                                    <option>На согласовании</option>
                                    <option>В работе</option>
                                    <option>Выполнено</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Цена (₽)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={form.price}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="form-group">
                                <label>Дата дедлайна</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={form.date}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Контактная информация */}
                    <div className="form-section">
                        <h3>📧 Контактная информация</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="example@company.com"
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="form-group">
                                <label>Телефон</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="+7 (999) 123-45-67"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Дополнительно */}
                    <div className="form-section">
                        <h3>📝 Дополнительно</h3>
                        <div className="form-group full">
                            <label>Комментарий</label>
                            <textarea
                                name="comment"
                                value={form.comment}
                                onChange={handleChange}
                                placeholder="Дополнительная информация о заказе..."
                                rows="5"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Кнопки */}
                    <div className="form-actions">
                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? '⏳ Создание...' : '✓ Создать заказ'}
                        </button>
                        <button 
                            type="button" 
                            className="btn btn-secondary"
                            onClick={handleReset}
                            disabled={isLoading}
                        >
                            ✕ Очистить форму
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}