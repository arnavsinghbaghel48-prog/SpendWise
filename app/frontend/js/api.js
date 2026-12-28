const API_BASE_URL = "http://127.0.0.1:8000";

// Get the stored JWT token
function getToken() {
    return localStorage.getItem("spendwise_token");
}

// Store the JWT token
function saveToken(token) {
    localStorage.setItem("spendwise_token", token);
}

// Remove authentication information
function logout() {
    localStorage.removeItem("spendwise_token");
    localStorage.removeItem("spendwise_user");

    window.location.href = "login.html";
}

// Common function for all API requests
async function apiRequest(endpoint, options = {}) {

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    const token = getToken();

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers: headers
        }
    );

    if (
    response.status === 401 &&
    !endpoint.includes("/api/auth/login") &&
    !endpoint.includes("/api/auth/signup")
) {
    logout();
    throw new Error("Session expired. Please login again.");
}

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = Array.isArray(data.detail)
            ? data.detail.map(error => error.msg).join(", ")
            : data.detail || "Something went wrong";

        throw new Error(message);
    }

    return data;
}