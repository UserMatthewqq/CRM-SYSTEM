import { useState, useEffect } from 'react';
import { updateOrder, fetchOrderComments, createComment, deleteComment } from '../api';
import '../styles/modal.css';

export default function OrderModal({ order, onClose }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    
    // Комментарии
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);
    const [showComments, setShowComments] = useState(false);
    
    const [form, setForm] = useState({
        name: order.name || '',
        company: order.company || '',
        status: order.status || 'Входящие',
        price: order.priceFormatted.replace(/[^\d]/g, '') || '',
        date: order.dateFormatted !== '—' ? formatDateForInput(order.dateFormatted) : '',
        email: extractEmail(order.contacts) || '',
        phone: extractPhone(order.contacts) || '',
        comment: order.comment || ''
    });

    useEffect(() => {
        if (showComments) {
            loadComments();
        }
    }, [showComments]);

    function formatDateForInput(dateStr) {
        if (!dateStr || dateStr === '—') return '';
        const parts = dateStr.split(' ');
        if (parts.length !== 3) return '';
        
        const months = {
            'янв': '01', 'фев': '02', 'мар': '03', 'апр': '04',
            'май': '05', 'июн': '06', 'июл': '07', 'авг': '08',
            'сен': '09', 'окт': '10', 'ноя': '11', 'дек': '12'
        };
        
        const day = parts[0].padStart(2, '0');
        const month = months[parts[1].toLowerCase()];
        const year = parts[2];
        
        return month ? `${year}-${month}-${day}` : '';
    }

    function extractEmail(contacts) {
        if (!contacts) return '';
        const parts = contacts.split(', ');
        return parts.find(p => p.includes('@')) || '';
    }

    function extractPhone(contacts) {
        if (!contacts) return '';
        const parts = contacts.split(', ');
        return parts.find(p => !p.includes('@')) || '';
    }

    const loadComments = async () => {
        setLoadingComments(true);
        try {
            const data = await fetchOrderComments(order.id);
            setComments(data);
        } catch (err) {
            console.error('Error loading comments:', err);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        
        try {
            await createComment(order.id, newComment);
            setNewComment('');
            loadComments();
        } catch (err) {
            setError('Ошибка добавления комментария');
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Удалить комментарий?')) return;
        
        try {
            await deleteComment(commentId);
            loadComments();
        } catch (err) {
            setError('Ошибка удаления комментария');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setError('');
        setIsSaving(true);

        if (!form.name.trim() || !form.company.trim()) {
            setError('Заполните название и компанию');
            setIsSaving(false);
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

        try {
            await updateOrder(order.id, parts.join(' '));
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-window modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Заказ #{order.id}</h2>
                    <button className="btn-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {error && <div className="modal-error">{error}</div>}

                    {/* Tabs */}
                    <div className="modal-tabs">
                        <button 
                            className={`tab ${!showComments ? 'active' : ''}`}
                            onClick={() => setShowComments(false)}
                        >
                            📋 Информация
                        </button>
                        <button 
                            className={`tab ${showComments ? 'active' : ''}`}
                            onClick={() => setShowComments(true)}
                        >
                            💬 Комментарии ({comments.length})
                        </button>
                    </div>

                    {!showComments ? (
                        !isEditing ? (
                            <div className="modal-view">
                                <div className="view-grid">
                                    <div className="view-item">
                                        <span className="label">Название</span>
                                        <p>{order.name}</p>
                                    </div>
                                    <div className="view-item">
                                        <span className="label">Компания</span>
                                        <p>{order.company}</p>
                                    </div>
                                    <div className="view-item">
                                        <span className="label">Статус</span>
                                        <p className="status-pill">{order.status}</p>
                                    </div>
                                    <div className="view-item">
                                        <span className="label">Цена</span>
                                        <p className="price">{order.priceFormatted}</p>
                                    </div>
                                    <div className="view-item">
                                        <span className="label">Дата</span>
                                        <p>{order.dateFormatted}</p>
                                    </div>
                                    <div className="view-item">
                                        <span className="label">Контакты</span>
                                        <p>{order.contacts || '—'}</p>
                                    </div>
                                </div>

                                {order.comment && (
                                    <div className="view-comment">
                                        <span className="label">Комментарий</span>
                                        <p>{order.comment}</p>
                                    </div>
                                )}

                                <div className="modal-actions">
                                    <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                                        ✏️ Редактировать
                                    </button>
                                    <button className="btn btn-secondary" onClick={onClose}>
                                        Закрыть
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="modal-edit">
                                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                                    <div className="form-grid-modal">
                                        <div className="form-group">
                                            <label>Название *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={form.name}
                                                onChange={handleChange}
                                                required
                                                disabled={isSaving}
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
                                                disabled={isSaving}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Статус</label>
                                            <select name="status" value={form.status} onChange={handleChange} disabled={isSaving}>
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
                                                disabled={isSaving}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Дата</label>
                                            <input
                                                type="date"
                                                name="date"
                                                value={form.date}
                                                onChange={handleChange}
                                                disabled={isSaving}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Email</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={form.email}
                                                onChange={handleChange}
                                                disabled={isSaving}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Телефон</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={form.phone}
                                                onChange={handleChange}
                                                disabled={isSaving}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group full">
                                        <label>Комментарий</label>
                                        <textarea
                                            name="comment"
                                            value={form.comment}
                                            onChange={handleChange}
                                            rows="4"
                                            disabled={isSaving}
                                        />
                                    </div>

                                    <div className="modal-actions">
                                        <button 
                                            type="submit" 
                                            className="btn btn-success"
                                            disabled={isSaving}
                                        >
                                            {isSaving ? '⏳ Сохранение...' : '✓ Сохранить'}
                                        </button>
                                        <button 
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => setIsEditing(false)}
                                            disabled={isSaving}
                                        >
                                            ✕ Отмена
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )
                    ) : (
                        <div className="comments-section">
                            {loadingComments ? (
                                <div className="loading-comments">⏳ Загрузка комментариев...</div>
                            ) : (
                                <>
                                    <div className="comments-list">
                                        {comments.length === 0 ? (
                                            <div className="no-comments">Нет комментариев</div>
                                        ) : (
                                            comments.map(comment => (
                                                <div key={comment.id} className="comment-item">
                                                    <div className="comment-header">
                                                        <span className="comment-author">{comment.author}</span>
                                                        <span className="comment-date">
                                                            {new Date(comment.createdAt).toLocaleString('ru-RU')}
                                                        </span>
                                                        <button 
                                                            className="btn-delete-comment"
                                                            onClick={() => handleDeleteComment(comment.id)}
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                    <div className="comment-text">{comment.text}</div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <div className="add-comment">
                                        <textarea
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            placeholder="Добавить комментарий..."
                                            rows="3"
                                        />
                                        <button 
                                            className="btn btn-primary"
                                            onClick={handleAddComment}
                                            disabled={!newComment.trim()}
                                        >
                                            💬 Добавить комментарий
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}