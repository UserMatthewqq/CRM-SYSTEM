const API_BASE = "/api";

// ============ AUTH ============
export const login = async (username, password) => {
    const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });
    
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Неверный логин или пароль");
        }
        throw new Error("Ошибка авторизации");
    }
    
    return await response.json();
};

// ============ ORDERS ============
export const fetchOrders = async () => {
    const response = await fetch(`${API_BASE}/order`);
    if (!response.ok) throw new Error("Ошибка загрузки заказов");
    return await response.json();
};

export const createOrder = async (text) => {
    const response = await fetch(`${API_BASE}/order`, {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: text,
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Ошибка создания заказа");
    }
    return await response.json();
};

export const updateOrder = async (id, text) => {
    const response = await fetch(`${API_BASE}/order/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: text,
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Ошибка обновления заказа");
    }
    return await response.json();
};

export const deleteOrder = async (id) => {
    const response = await fetch(`${API_BASE}/order/${id}`, { 
        method: "DELETE" 
    });
    if (!response.ok) throw new Error("Ошибка удаления заказа");
};

// ============ CUSTOMERS ============
export const fetchCustomers = async () => {
    const response = await fetch(`${API_BASE}/customer`);
    if (!response.ok) throw new Error("Ошибка загрузки клиентов");
    return await response.json();
};

export const createCustomer = async (customer) => {
    const response = await fetch(`${API_BASE}/customer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Ошибка создания клиента");
    }
    return await response.json();
};

export const updateCustomer = async (id, customer) => {
    const response = await fetch(`${API_BASE}/customer/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Ошибка обновления клиента");
    }
    return await response.json();
};

export const deleteCustomer = async (id) => {
    const response = await fetch(`${API_BASE}/customer/${id}`, { 
        method: "DELETE" 
    });
    if (!response.ok) throw new Error("Ошибка удаления клиента");
};

// ============ COMMENTS ============
export const fetchOrderComments = async (orderId) => {
    const response = await fetch(`${API_BASE}/order/${orderId}/comments`);
    if (!response.ok) throw new Error("Ошибка загрузки комментариев");
    return await response.json();
};

export const createComment = async (orderId, text, author = "Admin") => {
    const response = await fetch(`${API_BASE}/order/${orderId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, author })
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Ошибка создания комментария");
    }
    return await response.json();
};

export const deleteComment = async (id) => {
    const response = await fetch(`${API_BASE}/comment/${id}`, { 
        method: "DELETE" 
    });
    if (!response.ok) throw new Error("Ошибка удаления комментария");
};