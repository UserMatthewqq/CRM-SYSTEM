import '../styles/sidebar.css';

export default function Sidebar({ currentPage, setCurrentPage, username, onLogout }) {
    const menuItems = [
        { id: 'orders', label: 'Orders', icon: '📋' },
        { id: 'add-order', label: 'New Order', icon: '➕' },
        { id: 'customers', label: 'Customers', icon: '👥' }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo-container">
                    <span className="logo">W</span>
                </div>
                <span className="logo-text">CRM System<br/>by UserMatthewQQ</span>
            </div>

            <nav className="sidebar-menu">
                {menuItems.map(item => (
                    <button
                        key={item.id}
                        className={`menu-item ${currentPage === item.id ? 'active' : ''}`}
                        onClick={() => setCurrentPage(item.id)}
                    >
                        <span className="menu-icon">{item.icon}</span>
                        <span className="menu-label">{item.label}</span>
                    </button>
                ))}
            </nav>

            {/* Информация о пользователе и выход */}
            <div className="sidebar-footer">
                <div className="user-info">
                    <span className="user-icon">👤</span>
                    <span className="user-name">{username}</span>
                </div>
                <button className="btn-logout" onClick={onLogout} title="Выйти">
                    🚪 Выход
                </button>
            </div>
        </aside>
    );
}