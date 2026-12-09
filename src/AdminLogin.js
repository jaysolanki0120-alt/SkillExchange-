import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();

        // Clear any previous admin login
        localStorage.removeItem("adminLoggedIn");

        if (
            email.trim().toLowerCase() === "admin@skillexchange.com" &&
            password === "Admin@123"
        ) {
            localStorage.setItem("adminLoggedIn", "true");
            navigate("/admin-dashboard");
        } else {
            setError("Invalid admin email or password.");
        }
    };

    return (
        <div className="admin-login-page">

            <div className="admin-login-card">

                <div className="admin-login-icon">
                    🔐
                </div>

                <p className="admin-login-label">
                    ADMINISTRATION
                </p>

                <h1>Admin Login</h1>

                <p className="admin-login-subtitle">
                    Sign in to manage the Skill Exchange Platform.
                </p>

                <form onSubmit={handleLogin}>

                    <label>Admin Email</label>

                    <input
                        type="email"
                        placeholder="Enter admin email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setError("");
                        }}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter admin password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError("");
                        }}
                        required
                    />

                    {error && (
                        <div className="admin-login-error">
                            {error}
                        </div>
                    )}

                    <button type="submit">
                        Login to Admin Panel
                    </button>

                </form>

                <div className="admin-login-footer">
                    Authorized administrators only
                </div>

            </div>

        </div>
    );
}

export default AdminLogin;