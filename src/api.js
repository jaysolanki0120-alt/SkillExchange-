import axios from "axios";

const API = axios.create({
    baseURL:
        process.env.REACT_APP_API_URL ||
        (process.env.NODE_ENV === "production"
            ? "https://skillexchange-n2ch.onrender.com/api"
            : "http://localhost:5000/api")
});

export default API;