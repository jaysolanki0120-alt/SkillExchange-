
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import AdminSidebar from "./AdminSidebar";
import "./AdminRequests.css";

function AdminRequests() {

    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);

    const ADMIN_EMAIL = "admin@skillexchange.com";

    useEffect(() => {

        const adminLoggedIn =
            localStorage.getItem("adminLoggedIn");

        if (adminLoggedIn !== "true") {
            navigate("/admin-login");
            return;
        }

        loadData();

    }, [navigate]);

    // LOAD DATA
    const loadData = async () => {

        try {

            setLoading(true);

            const [
                requestsResponse,
                skillsResponse
            ] = await Promise.all([
                API.get("/requests"),
                API.get("/skills")
            ]);

            setRequests(requestsResponse.data);
            setSkills(skillsResponse.data);

        } catch (error) {

            console.log(
                "Error loading requests:",
                error
            );

        } finally {

            setLoading(false);

        }
    };

    // UPDATE REQUEST STATUS
    const updateRequestStatus = async (id, status) => {

        try {

            setUpdatingId(id);

            await API.put(
                `/requests/${id}`,
                {
                    status: status
                }
            );

            if (status === "accepted") {
                alert(
                    "Skill request accepted successfully!"
                );
            } else {
                alert(
                    "Skill request rejected successfully!"
                );
            }

            await loadData();

        } catch (error) {

            console.log(
                "Error updating request:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to update request."
            );

        } finally {

            setUpdatingId(null);

        }
    };

    // FIND SKILLS ADDED BY ADMIN
    const adminSkillNames = skills
        .filter(
            (skill) =>
                skill.ownerEmail?.toLowerCase() ===
                ADMIN_EMAIL
        )
        .map(
            (skill) =>
                skill.name?.toLowerCase()
        );

    // REQUESTS FOR ADMIN-ADDED SKILLS
    const myRequests =
        requests.filter(
            (request) =>
                adminSkillNames.includes(
                    request.skillWanted?.toLowerCase()
                )
        );

    // FILTER REQUESTS
    let filteredRequests = requests;

    if (filter === "pending") {

        filteredRequests =
            requests.filter(
                (request) =>
                    request.status === "pending"
            );

    }

    if (filter === "accepted") {

        filteredRequests =
            requests.filter(
                (request) =>
                    request.status === "accepted"
            );

    }

    if (filter === "rejected") {

        filteredRequests =
            requests.filter(
                (request) =>
                    request.status === "rejected"
            );

    }

    if (filter === "my-requests") {

        filteredRequests = myRequests;

    }

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString();

    };

    return (

        <div className="admin-requests-page">

            {/* SHARED SIDEBAR */}
            <AdminSidebar activePage="requests" />

            {/* MAIN CONTENT */}
            <main className="admin-requests-main">

                <div className="admin-requests-header">

                    <div>

                        <p>
                            ADMINISTRATION
                        </p>

                        <h1>
                            Skill Requests
                        </h1>

                        <span>
                            Review and manage client requests for platform skills.
                        </span>

                    </div>

                </div>

                {/* FILTERS */}
                <div className="admin-request-filters">

                    <button
                        className={
                            filter === "all" ? "active" : ""
                        }
                        onClick={() => setFilter("all")}
                    >
                        All
                    </button>

                    <button
                        className={
                            filter === "pending" ? "active" : ""
                        }
                        onClick={() => setFilter("pending")}
                    >
                        Pending
                    </button>

                    <button
                        className={
                            filter === "accepted" ? "active" : ""
                        }
                        onClick={() => setFilter("accepted")}
                    >
                        Accepted
                    </button>

                    <button
                        className={
                            filter === "rejected" ? "active" : ""
                        }
                        onClick={() => setFilter("rejected")}
                    >
                        Rejected
                    </button>

                    <button
                        className={
                            filter === "my-requests" ? "active" : ""
                        }
                        onClick={() => setFilter("my-requests")}
                    >
                        My Requests
                    </button>

                </div>

                {/* LOADING */}
                {loading && (

                    <div className="admin-requests-message">

                        <div>🔄</div>

                        <h2>
                            Loading Requests...
                        </h2>

                        <p>
                            Please wait...
                        </p>

                    </div>

                )}

                {/* NO REQUESTS */}
                {!loading &&
                    filteredRequests.length === 0 && (

                    <div className="admin-requests-message">

                        <div>
                            {filter === "my-requests" ? "📚" : "🔄"}
                        </div>

                        <h2>
                            {filter === "my-requests"
                                ? "No Requests for Your Skills"
                                : "No Requests Found"}
                        </h2>

                        <p>
                            {filter === "my-requests"
                                ? "No clients have requested your admin-added skills yet."
                                : "There are no skill exchange requests here."}
                        </p>

                    </div>

                )}

                {/* REQUEST CARDS */}
                {!loading &&
                    filteredRequests.length > 0 && (

                    <div className="admin-requests-grid">

                        {filteredRequests.map((request) => (

                            <div
                                className="admin-request-card"
                                key={request._id}
                            >

                                <div className="admin-request-card-top">

                                    <div className="admin-request-icon">
                                        🔄
                                    </div>

                                    <span
                                        className={`admin-request-status ${request.status}`}
                                    >
                                        {request.status}
                                    </span>

                                </div>

                                {/* SKILL REQUESTED */}
                                <div className="admin-request-skill">

                                    <span>
                                        Skill Requested
                                    </span>

                                    <strong>
                                        {request.skillWanted}
                                    </strong>

                                </div>

                                {/* CLIENT / SKILL OWNER */}
                                <div className="admin-request-exchange">

                                    <div>

                                        <span>
                                            Client
                                        </span>

                                        <strong>
                                            {request.fromEmail}
                                        </strong>

                                    </div>

                                    <div className="admin-request-arrow">
                                        →
                                    </div>

                                    <div>

                                        <span>
                                            Skill Owner
                                        </span>

                                        <strong>
                                            {request.toEmail}
                                        </strong>

                                    </div>

                                </div>

                                {/* SKILL OFFERED */}
                                <div className="admin-request-offered">

                                    <span>
                                        Skill Offered By Client
                                    </span>

                                    <strong>
                                        {request.skillOffered}
                                    </strong>

                                </div>

                                {/* MESSAGE */}
                                {request.message && (

                                    <div className="admin-request-message-text">

                                        <span>
                                            Client Message
                                        </span>

                                        <p>
                                            {request.message}
                                        </p>

                                    </div>

                                )}

                                {/* DATE */}
                                <div className="admin-request-footer">

                                    <span>
                                        Requested
                                    </span>

                                    <strong>
                                        {formatDate(request.createdAt)}
                                    </strong>

                                </div>

                                {/* ACCEPT / REJECT ONLY IN MY REQUESTS */}
                                {filter === "my-requests" && (

                                    <div className="admin-request-actions">

                                        <button
                                            className="admin-request-accept"
                                            disabled={updatingId === request._id}
                                            onClick={() =>
                                                updateRequestStatus(
                                                    request._id,
                                                    "accepted"
                                                )
                                            }
                                        >
                                            {updatingId === request._id
                                                ? "Updating..."
                                                : "✓ Accept"}
                                        </button>

                                        <button
                                            className="admin-request-reject"
                                            disabled={updatingId === request._id}
                                            onClick={() =>
                                                updateRequestStatus(
                                                    request._id,
                                                    "rejected"
                                                )
                                            }
                                        >
                                            {updatingId === request._id
                                                ? "Updating..."
                                                : "✕ Reject"}
                                        </button>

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

export default AdminRequests;
