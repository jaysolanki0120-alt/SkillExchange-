
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import AdminSidebar from "./AdminSidebar";
import "./AdminUnblockRequests.css";

function AdminUnblockRequests() {

    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {

        if (
            localStorage.getItem("adminLoggedIn") !== "true"
        ) {
            navigate("/admin-login");
            return;
        }

        loadRequests();

    }, [navigate]);

    // LOAD UNBLOCK REQUESTS
    const loadRequests = async () => {

        try {

            setLoading(true);

            const response =
                await API.get("/unblock-requests");

            setRequests(response.data);

        } catch (error) {

            console.log(
                "Unblock Requests Error:",
                error
            );

        } finally {

            setLoading(false);

        }
    };

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) {
            return "";
        }

        return new Date(date).toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    };

    // UNBLOCK USER
    const handleUnblockUser = async (request) => {

        const confirmUnblock =
            window.confirm(
                `Are you sure you want to unblock ${request.userEmail}?`
            );

        if (!confirmUnblock) {
            return;
        }

        try {

            setProcessingId(request._id);

            // FIND USER BY EMAIL
            const usersResponse =
                await API.get("/auth/users");

            const user =
                usersResponse.data.find(
                    (item) =>
                        item.email?.toLowerCase() ===
                        request.userEmail?.toLowerCase()
                );

            if (!user) {

                alert("User account was not found.");
                return;

            }

            // UNBLOCK USER
            await API.put(
                `/auth/users/${user._id}/unblock`
            );

            // MARK REQUEST AS APPROVED
            await API.put(
                `/unblock-requests/${request._id}`,
                {
                    status: "approved"
                }
            );

            alert(
                `${request.userEmail} has been unblocked successfully.`
            );

            // REFRESH REQUEST LIST
            await loadRequests();

        } catch (error) {

            console.log(
                "Unblock User Error:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to unblock user."
            );

        } finally {

            setProcessingId(null);

        }
    };

    return (

        <div className="admin-unblock-page">

            {/* SHARED ADMIN SIDEBAR */}
            <AdminSidebar activePage="unblock" />

            {/* MAIN CONTENT */}
            <main className="admin-unblock-main">

                <div className="admin-unblock-header">

                    <div>

                        <p>
                            ACCOUNT MANAGEMENT
                        </p>

                        <h1>
                            Unblock Requests
                        </h1>

                        <span>
                            View messages from users
                            requesting account unblocking.
                        </span>

                    </div>

                    <button
                        className="admin-unblock-refresh"
                        onClick={loadRequests}
                    >
                        ↻ Refresh
                    </button>

                </div>

                {/* SUMMARY */}
                <div className="admin-unblock-summary">

                    <div className="admin-unblock-stat">

                        <span>
                            Total Requests
                        </span>

                        <strong>
                            {requests.length}
                        </strong>

                    </div>

                    <div className="admin-unblock-stat">

                        <span>
                            Pending
                        </span>

                        <strong>
                            {
                                requests.filter(
                                    (request) =>
                                        request.status === "pending"
                                ).length
                            }
                        </strong>

                    </div>

                </div>

                {/* REQUESTS */}
                {loading ? (

                    <div className="admin-unblock-empty">

                        Loading unblock requests...

                    </div>

                ) : requests.length === 0 ? (

                    <div className="admin-unblock-empty">

                        <div>
                            📭
                        </div>

                        <h2>
                            No Unblock Requests
                        </h2>

                        <p>
                            There are currently no
                            messages from blocked users.
                        </p>

                    </div>

                ) : (

                    <div className="admin-unblock-list">

                        {requests.map((request) => (

                            <div
                                className="admin-unblock-card"
                                key={request._id}
                            >

                                {/* CARD TOP */}
                                <div className="admin-unblock-card-top">

                                    <div className="admin-unblock-user">

                                        <div className="admin-unblock-avatar">

                                            {request.userEmail
                                                ?.charAt(0)
                                                ?.toUpperCase()}

                                        </div>

                                        <div>

                                            <h3>
                                                {request.userEmail}
                                            </h3>

                                            <span>
                                                {formatDate(request.createdAt)}
                                            </span>

                                        </div>

                                    </div>

                                    <span
                                        className={`admin-unblock-status ${request.status}`}
                                    >
                                        {request.status}
                                    </span>

                                </div>

                                {/* MESSAGE */}
                                <div className="admin-unblock-message">

                                    <span>
                                        MESSAGE FROM USER
                                    </span>

                                    <p>
                                        {request.message}
                                    </p>

                                </div>

                                {/* ACTION */}
                                {request.status === "pending" && (

                                    <div className="admin-unblock-action">

                                        <button
                                            className="admin-unblock-user-button"
                                            onClick={() =>
                                                handleUnblockUser(request)
                                            }
                                            disabled={
                                                processingId === request._id
                                            }
                                        >

                                            {processingId === request._id
                                                ? "Unblocking..."
                                                : "🔓 Unblock User"}

                                        </button>

                                    </div>

                                )}

                                {/* APPROVED MESSAGE */}
                                {request.status === "approved" && (

                                    <div className="admin-unblock-approved">

                                        ✓ User has been unblocked.

                                    </div>

                                )}

                                {/* REJECTED MESSAGE */}
                                {request.status === "rejected" && (

                                    <div className="admin-unblock-rejected">

                                        ✕ Unblock request rejected.

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </main>

        </div>
    );
}

export default AdminUnblockRequests;
