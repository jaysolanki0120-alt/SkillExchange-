
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./Requests.css";

function Requests() {
    const navigate = useNavigate();

    // STABLE USER OBJECT
    const [storedUser] = useState(() =>
        JSON.parse(localStorage.getItem("user"))
    );

    const [user, setUser] = useState(storedUser);
    const [requests, setRequests] = useState([]);
    const [activeTab, setActiveTab] = useState("received");
    const [loading, setLoading] = useState(true);

    const [blockedUser, setBlockedUser] = useState(
        storedUser?.blocked === true
    );

    const [blockReason, setBlockReason] = useState(
        localStorage.getItem("blockReason") || ""
    );

    const [showUnblockForm, setShowUnblockForm] = useState(false);
    const [unblockMessage, setUnblockMessage] = useState("");
    const [sendingUnblockRequest, setSendingUnblockRequest] = useState(false);
    const [unblockMessageStatus, setUnblockMessageStatus] = useState("");

    // LOAD REQUESTS
    const loadRequests = useCallback(async () => {
        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const profileResponse = await API.get(
                `/auth/profile/${encodeURIComponent(storedUser.email)}`
            );

            const latestUser = profileResponse.data;

            const updatedUser = {
                ...storedUser,
                id: latestUser._id || storedUser.id,
                name: latestUser.name,
                email: latestUser.email,
                role: latestUser.role,
                bio: latestUser.bio,
                blocked: latestUser.blocked === true
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            setUser(updatedUser);

            if (latestUser.blocked === true) {
                setBlockedUser(true);

                setBlockReason(
                    localStorage.getItem("blockReason") || ""
                );

                return;
            }

            setBlockedUser(false);

            const response = await API.get("/requests");

            setRequests(response.data || []);

        } catch (error) {
            console.log("Requests Error:", error);
        } finally {
            setLoading(false);
        }

    }, [storedUser, navigate]);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    // ACCEPT OR REJECT REQUEST
    const updateRequest = async (id, status) => {
        const action = status === "accepted"
            ? "accept"
            : "reject";

        if (
            !window.confirm(
                `Are you sure you want to ${action} this request?`
            )
        ) {
            return;
        }

        try {
            const response = await API.put(
                `/requests/${id}`,
                { status }
            );

            if (
                status === "rejected" &&
                response.data?.automaticallyBlocked === true
            ) {
                const updatedUser = {
                    ...user,
                    blocked: true
                };

                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

                localStorage.setItem(
                    "blockReason",
                    "multiple_rejections"
                );

                setUser(updatedUser);
                setBlockReason("multiple_rejections");
                setBlockedUser(true);

                return;
            }

            await loadRequests();

        } catch (error) {
            console.log("Update Request Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to update request."
            );
        }
    };

    // SEND UNBLOCK REQUEST
    const handleSendUnblockRequest = async () => {
        if (!unblockMessage.trim()) {
            setUnblockMessageStatus(
                "Please enter a message."
            );

            return;
        }

        try {
            setSendingUnblockRequest(true);
            setUnblockMessageStatus("");

            await API.post("/unblock-requests", {
                userEmail: user?.email,
                message: unblockMessage.trim()
            });

            setUnblockMessage("");
            setShowUnblockForm(false);

            setUnblockMessageStatus(
                "Your unblock request has been sent to the administrator."
            );

        } catch (error) {
            console.log("Unblock Request Error:", error);

            setUnblockMessageStatus(
                error.response?.data?.message ||
                "Unable to send unblock request."
            );

        } finally {
            setSendingUnblockRequest(false);
        }
    };

    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem("user");
        localStorage.removeItem("blockReason");
        localStorage.removeItem("token");
        localStorage.removeItem("adminLoggedIn");

        navigate("/login", { replace: true });

    };
    // LOADING SCREEN
    if (loading) {
        return (
            <div className="dashboard-page">

                <Sidebar />

                <main className="dashboard-main">

                    <div
                        style={{
                            minHeight: "80vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#667085",
                            fontSize: "14px"
                        }}
                    >
                        Loading requests...
                    </div>

                </main>

            </div>
        );
    }

    // BLOCKED ACCOUNT SCREEN
    if (blockedUser) {
        return (
            <div className="dashboard-page">

                <Sidebar />

                <main className="dashboard-main blocked-dashboard-main">

                    <div className="blocked-account-box">

                        <div className="blocked-account-icon">
                            🚫
                        </div>

                        {blockReason === "multiple_rejections" ? (
                            <>
                                <p className="blocked-account-label">
                                    ACCOUNT RESTRICTED
                                </p>

                                <h1>
                                    Your Account Has Been Restricted
                                </h1>

                                <p>
                                    Your account has been restricted because
                                    you have rejected multiple skill exchange
                                    requests.
                                </p>

                                <p>
                                    You can send a message to the administrator
                                    requesting your account to be unblocked.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="blocked-account-label">
                                    ACCOUNT RESTRICTED
                                </p>

                                <h1>
                                    Your Account Has Been Blocked
                                </h1>

                                <p>
                                    Your account has been temporarily restricted
                                    due to misuse or violation of the platform
                                    guidelines.
                                </p>

                                <p>
                                    You can send a message to the administrator
                                    requesting your account to be unblocked.
                                </p>
                            </>
                        )}

                        {!showUnblockForm && (
                            <div className="blocked-account-actions">

                                <button
                                    className="blocked-request-button"
                                    onClick={() =>
                                        setShowUnblockForm(true)
                                    }
                                >
                                    📨 Request Unblock
                                </button>

                                <button
                                    className="blocked-logout-button"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>

                            </div>
                        )}

                        {showUnblockForm && (
                            <div className="unblock-request-form">

                                <h2>
                                    Request Account Unblock
                                </h2>

                                <p>
                                    Write a message to the administrator
                                    explaining why you want your account
                                    to be unblocked.
                                </p>

                                <textarea
                                    value={unblockMessage}
                                    onChange={(e) => {
                                        setUnblockMessage(e.target.value);
                                        setUnblockMessageStatus("");
                                    }}
                                    placeholder="Write your message to the administrator..."
                                    rows="6"
                                />

                                {unblockMessageStatus && (
                                    <div
                                        className={
                                            unblockMessageStatus.includes(
                                                "sent to the administrator"
                                            )
                                                ? "unblock-success"
                                                : "unblock-error"
                                        }
                                    >
                                        {unblockMessageStatus}
                                    </div>
                                )}

                                <div className="unblock-form-actions">

                                    <button
                                        className="unblock-cancel-button"
                                        onClick={() => {
                                            setShowUnblockForm(false);
                                            setUnblockMessage("");
                                            setUnblockMessageStatus("");
                                        }}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        className="unblock-send-button"
                                        onClick={handleSendUnblockRequest}
                                        disabled={sendingUnblockRequest}
                                    >
                                        {sendingUnblockRequest
                                            ? "Sending..."
                                            : "Send Request"}
                                    </button>

                                </div>

                            </div>
                        )}

                        {!showUnblockForm && unblockMessageStatus && (
                            <div className="unblock-success">
                                {unblockMessageStatus}
                            </div>
                        )}

                    </div>

                </main>

            </div>
        );
    }

    // RECEIVED REQUESTS
    const receivedRequests = requests.filter(
        (request) =>
            request.toEmail?.toLowerCase() ===
            user?.email?.toLowerCase()
    );

    // SENT REQUESTS
    const sentRequests = requests.filter(
        (request) =>
            request.fromEmail?.toLowerCase() ===
            user?.email?.toLowerCase()
    );

    const displayedRequests =
        activeTab === "received"
            ? receivedRequests
            : sentRequests;

    return (
        <div className="dashboard-page">

            <Sidebar />

            <main className="dashboard-main requests-main">

                {/* PAGE HEADER */}

                <div className="requests-header">

                    <div>

                        <p className="dashboard-label">
                            SKILL EXCHANGE
                        </p>

                        <h1>My Requests</h1>

                        <p>
                            Manage your skill exchange requests and connections.
                        </p>

                    </div>

                </div>

                {/* REQUEST TABS */}

                <div className="request-tabs">

                    <button
                        className={
                            activeTab === "received"
                                ? "request-tab active"
                                : "request-tab"
                        }
                        onClick={() => setActiveTab("received")}
                    >
                        📥 Received Requests

                        <span>
                            {receivedRequests.length}
                        </span>

                    </button>

                    <button
                        className={
                            activeTab === "sent"
                                ? "request-tab active"
                                : "request-tab"
                        }
                        onClick={() => setActiveTab("sent")}
                    >
                        📤 Sent Requests

                        <span>
                            {sentRequests.length}
                        </span>

                    </button>

                </div>

                {/* REQUEST LIST */}

                <div className="requests-list">

                    {displayedRequests.length === 0 ? (

                        <div className="empty-requests">

                            <div className="empty-request-icon">
                                📭
                            </div>

                            <h2>No Requests Found</h2>

                            <p>
                                You don't have any{" "}
                                {activeTab === "received"
                                    ? "received"
                                    : "sent"}{" "}
                                skill exchange requests yet.
                            </p>

                        </div>

                    ) : (

                        displayedRequests.map((request) => (

                            <div
                                className="request-card"
                                key={request._id}
                            >

                                <div className="request-card-top">

                                    <div className="request-person">

                                        <div className="request-avatar">

                                            {(activeTab === "received"
                                                ? request.fromEmail
                                                : request.toEmail
                                            )
                                                ?.charAt(0)
                                                ?.toUpperCase()}

                                        </div>

                                        <div>

                                            <h3>
                                                {activeTab === "received"
                                                    ? request.fromEmail
                                                    : request.toEmail}
                                            </h3>

                                            <span>
                                                {activeTab === "received"
                                                    ? "Sent you a skill exchange request"
                                                    : "You sent a skill exchange request"}
                                            </span>

                                        </div>

                                    </div>

                                    <div
                                        className={`request-status ${request.status}`}
                                    >
                                        {request.status}
                                    </div>

                                </div>

                                {/* EXCHANGE SKILLS */}

                                <div className="request-skills">

                                    <div className="request-skill-box">

                                        <span>
                                            Skill Offered
                                        </span>

                                        <strong>
                                            {request.skillOffered}
                                        </strong>

                                    </div>

                                    <div className="request-arrow">
                                        ⇄
                                    </div>

                                    <div className="request-skill-box">

                                        <span>
                                            Skill Wanted
                                        </span>

                                        <strong>
                                            {request.skillWanted}
                                        </strong>

                                    </div>

                                </div>

                                {/* REQUEST MESSAGE */}

                                {request.message && (

                                    <div className="request-message">

                                        <span>Message</span>

                                        <p>{request.message}</p>

                                    </div>

                                )}

                                {/* RECEIVED REQUEST ACTIONS */}

                                {activeTab === "received" && (

                                    <div className="request-actions">

                                        <button
                                            type="button"
                                            className="accept-request-button"
                                            onClick={() =>
                                                updateRequest(
                                                    request._id,
                                                    "accepted"
                                                )
                                            }
                                        >
                                            ✓ Accept
                                        </button>

                                        <button
                                            type="button"
                                            className="reject-request-button"
                                            onClick={() =>
                                                updateRequest(
                                                    request._id,
                                                    "rejected"
                                                )
                                            }
                                        >
                                            ✕ Reject
                                        </button>

                                    </div>

                                )}

                                {/* ACCEPTED STATUS */}

                                {request.status === "accepted" && (

                                    <div className="request-result accepted-result">
                                        ✓ Request Accepted
                                    </div>

                                )}

                                {/* REJECTED STATUS */}

                                {request.status === "rejected" && (

                                    <div className="request-result rejected-result">
                                        ✕ Request Rejected
                                    </div>

                                )}

                            </div>

                        ))

                    )}

                </div>

            </main>

        </div>
    );
}

export default Requests;
