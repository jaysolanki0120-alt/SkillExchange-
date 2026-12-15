
import axios from "axios";

const API = axios.create({
    baseURL:
        process.env.REACT_APP_API_URL ||
        (process.env.NODE_ENV === "production"
            ? "https://skillexchange-n2ch.onrender.com/api"
            : "http://localhost:5000/api")
});


// =========================
// JWT AUTHENTICATION
// =========================

API.interceptors.request.use(
    (config) => {

        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


export default API;
