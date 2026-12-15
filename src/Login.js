
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "./services/authService";
import "./Login.css";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {

        e.preventDefault();

        try {

            const data = await loginUser({
                email: email.trim().toLowerCase(),
                password
            });

            // Verify login response
            if (!data.token || !data.user) {
                throw new Error("Invalid login response");
            }

            // Clear previous login information
            localStorage.removeItem("adminLoggedIn");
            localStorage.removeItem("user");
            localStorage.removeItem("token");

            // Save JWT token
            localStorage.setItem(
                "token",
                data.token
            );

            // Save logged-in user
            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            alert(data.message);

            // Redirect according to user role
            if (data.user.role === "admin") {

                localStorage.setItem(
                    "adminLoggedIn",
                    "true"
                );

                navigate("/admin-dashboard", {
                    replace: true
                });

            } else {

                navigate("/dashboard", {
                    replace: true
                });

            }

        } catch (error) {

            alert(
                error.response?.data?.message ||
                error.message ||
                "Login failed"
            );

        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                <a href="/" className="back-website">
                    ← Back to Website
                </a>

                <div className="login-brand">
                    Skill Exchange
                </div>

                <p className="login-label">
                    WELCOME BACK
                </p>

                <h1>Login to your account</h1>

                <p className="login-description">
                    Continue your learning journey and connect
                    with the skill exchange community.
                </p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Login
                    </button>

                </form>

                <p className="register-text">
                    Don't have an account?
                    <a href="/register"> Join Now</a>
                </p>

            </div>

        </div>
    );
}

export default Login;
