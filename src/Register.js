import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "./services/authService";
import "./Register.css";

function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 6) {
            setError(
                "Password must contain at least 6 characters."
            );
            return;
        }

        try {

            setLoading(true);

            const response = await registerUser({
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            setSuccess(
                response.message ||
                "Registration successful."
            );

            setFormData({
                name: "",
                email: "",
                password: "",
                confirmPassword: ""
            });

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {

            console.log(
                "Registration Error:",
                error
            );

            if (error.response) {

                setError(
                    error.response.data?.message ||
                    "Registration failed."
                );

            } else {

                setError(
                    "Unable to connect to the server. Please make sure the Node.js server is running."
                );
            }

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="register-page">

            <div className="register-card">

                <div className="register-header">

                    <div className="register-icon">
                        🎓
                    </div>

                    <p className="register-label">
                        SKILL EXCHANGE
                    </p>

                    <h1>
                        Create Account
                    </h1>

                    <p className="register-subtitle">
                        Join the student skill exchange
                        community.
                    </p>

                </div>


                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    <div className="register-form-group">

                        <label>
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                        />

                    </div>


                    <div className="register-form-group">

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                        />

                    </div>


                    <div className="register-form-group">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={handleChange}
                        />

                    </div>


                    <div className="register-form-group">

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />

                    </div>


                    {error && (

                        <div className="register-error">
                            {error}
                        </div>

                    )}


                    {success && (

                        <div className="register-success">
                            {success}
                        </div>

                    )}


                    <button
                        type="submit"
                        className="register-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating Account..."
                            : "Create Account"
                        }

                    </button>

                </form>


                <div className="register-login">

                    <span>
                        Already have an account?
                    </span>

                    <Link to="/login">
                        Login
                    </Link>

                </div>


                <div className="register-footer">

                    By creating an account, you agree
                    to use the Skill Exchange Platform
                    responsibly.

                </div>

            </div>

        </div>
    );
}

export default Register;