import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AddOrderPage from './pages/AddOrderPage';
import CustomersPage from './pages/CustomersPage';
import LoginPage from './pages/LoginPage';
import './styles/app.css';

function App() {
    const [currentPage, setCurrentPage] = useState('orders');
    const [refreshKey, setRefreshKey] = useState(0);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState('');

    // Проверяем авторизацию при загрузке
    useEffect(() => {
        const savedUsername = localStorage.getItem('username');
        if (savedUsername) {
            setIsAuthenticated(true);
            setUsername(savedUsername);
        }
    }, []);

    const handleLogin = (user) => {
        setIsAuthenticated(true);
        setUsername(user);
    };

    const handleLogout = () => {
        localStorage.removeItem('username');
        setIsAuthenticated(false);
        setUsername('');
        setCurrentPage('orders');
    };

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
        setCurrentPage('orders');
    };

    // Если не авторизован, показываем страницу входа
    if (!isAuthenticated) {
        return <LoginPage onLogin={handleLogin} />;
    }

    const renderPage = () => {
        switch(currentPage) {
            case 'orders':
                return <Dashboard key={refreshKey} onRefresh={handleRefresh} />;
            case 'add-order':
                return <AddOrderPage onOrderAdded={handleRefresh} />;
            case 'customers':
                return <CustomersPage />;
            default:
                return <Dashboard key={refreshKey} onRefresh={handleRefresh} />;
        }
    };

    return (
        <div className="crm-container">
            <Sidebar 
                currentPage={currentPage} 
                setCurrentPage={setCurrentPage}
                username={username}
                onLogout={handleLogout}
            />
            <main className="crm-main">
                {renderPage()}
            </main>
        </div>
    );
}

export default App;