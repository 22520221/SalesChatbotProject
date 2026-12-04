
import axios from "axios";

const DEFAULT_API_URL = import.meta.env.PROD
    ? "https://saleschatbotproject.onrender.com/api"
    : "http://localhost:3000/api";

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || DEFAULT_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

export default api;
