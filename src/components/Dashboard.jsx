import { useState, useEffect } from 'react';
import { fetchOrders, deleteOrder } from '../api';
import OrderModal from './OrderModal';
import '../styles/dashboard.css';

export default function Dashboard({ onRefresh }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const data = await fetchOrders();
            setOrders(data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteOrder = async (id, event) => {
        event.stopPropagation();
        if (window.confirm('Удалить этот заказ?')) {
            try {
                await deleteOrder(id);
                loadOrders();
            } catch (error) {
                console.error('Error deleting order:', error);
            }
        }
    };

    const handleCardClick = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
        loadOrders();
    };

    // Группировка заказов по статусам
    const statuses = ['Входящие', 'На согласовании', 'В работе', 'Выполнено'];
    const ordersByStatus = {};

    statuses.forEach(status => {
        ordersByStatus[status] = orders.filter(o => 
            (o.status || 'Входящие').toLowerCase() === status.toLowerCase()
        );
    });

    if (loading) {
        return <div className="loading-screen">⏳ Загрузка заказов...</div>;
    }

    return (
        <>
            <div className="dashboard-header">
                <h1>Заказы</h1>
                <button className="btn-refresh" onClick={loadOrders} title="Обновить">
                    🔄
                </button>
            </div>

            <div className="kanban-board">
                {statuses.map(status => (
                    <div key={status} className="kanban-column">
                        <div className="column-title">
                            <h3>{status}</h3>
                            <span className="count">{ordersByStatus[status].length}</span>
                        </div>

                        <div className="column-cards">
                            {ordersByStatus[status].length === 0 ? (
                                <div className="empty-state">Нет заказов</div>
                            ) : (
                                ordersByStatus[status].map(order => (
                                    <div
                                        key={order.id}
                                        className="order-card"
                                        onClick={() => handleCardClick(order)}
                                    >
                                        <div className="card-top">
                                            <h4 className="card-title">{order.name}</h4>
                                            <button
                                                className="btn-delete-card"
                                                onClick={(e) => handleDeleteOrder(order.id, e)}
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <p className="card-company">{order.company}</p>

                                        <div className="card-meta">
                                            <div className="meta-item">
                                                <span className="meta-label">Цена:</span>
                                                <span className="meta-value price">{order.priceFormatted}</span>
                                            </div>
                                            <div className="meta-item">
                                                <span className="meta-label">Дата:</span>
                                                <span className="meta-value">{order.dateFormatted}</span>
                                            </div>
                                        </div>

                                        {order.contacts && (
                                            <div className="card-contacts">
                                                <span className="contact-icon">📧</span>
                                                <span className="contact-text">{order.contacts}</span>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && selectedOrder && (
                <OrderModal order={selectedOrder} onClose={handleCloseModal} />
            )}
        </>
    );
}