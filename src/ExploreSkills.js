
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./ExploreSkills.css";

function ExploreSkills() {
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [requests, setRequests] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const [selectedSkill, setSelectedSkill] = useState(null);
    const [skillOffered, setSkillOffered] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    // Check whether the logged-in user owns this skill
    const isMySkill = (skill) => {
        return (
            skill.ownerEmail?.toLowerCase() ===
            user?.email?.toLowerCase()
        );
    };

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }

        loadData();
    }, [navigate]);

    // =========================
    // LOAD SKILLS + REQUESTS
    // =========================

    const loadData = async () => {
        try {
            setLoading(true);

            const [
                skillsResponse,
                requestsResponse
            ] = await Promise.all([
                API.get("/skills"),
                API.get("/requests")
            ]);

            setSkills(skillsResponse.data);
            setRequests(requestsResponse.data);

        } catch (error) {
            console.log(
                "Error loading skills:",
                error
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // GET USER REQUEST
    // =========================

    const getSkillRequest = (skill) => {

        const skillRequests = requests.filter(
            (request) =>
                request.fromEmail?.toLowerCase() ===
                    user?.email?.toLowerCase() &&
                request.toEmail?.toLowerCase() ===
                    skill.ownerEmail?.toLowerCase() &&
                request.skillWanted?.toLowerCase() ===
                    skill.name?.toLowerCase()
        );

        /*
         * If multiple requests exist for the
         * same skill, accepted has highest priority.
         */

        const acceptedRequest =
            skillRequests.find(
                (request) =>
                    request.status === "accepted"
            );

        if (acceptedRequest) {
            return acceptedRequest;
        }

        const pendingRequest =
            skillRequests.find(
                (request) =>
                    request.status === "pending"
            );

        if (pendingRequest) {
            return pendingRequest;
        }

        const rejectedRequest =
            skillRequests.find(
                (request) =>
                    request.status === "rejected"
            );

        if (rejectedRequest) {
            return rejectedRequest;
        }

        return null;
    };

    // =========================
    // BUTTON STATUS
    // =========================

    const getButtonStatus = (skill) => {

        const request =
            getSkillRequest(skill);

        if (!request) {
            return "request";
        }

        if (request.status === "pending") {
            return "pending";
        }

        if (request.status === "accepted") {
            return "accepted";
        }

        if (request.status === "rejected") {
            return "rejected";
        }

        return "request";
    };

    // =========================
    // SEARCH
    // =========================

    const filteredSkills =
        skills.filter((skill) => {

            const searchText =
                search.toLowerCase();

            return (
                skill.name
                    .toLowerCase()
                    .includes(searchText) ||

                skill.category
                    .toLowerCase()
                    .includes(searchText) ||

                skill.level
                    .toLowerCase()
                    .includes(searchText)
            );
        });

    // =========================
    // OPEN REQUEST FORM
    // =========================

    const openRequestForm = (skill) => {

        // Prevent requesting your own skill
        if (isMySkill(skill)) {
            return;
        }

        const status =
            getButtonStatus(skill);

        // Accepted → My Learning
        if (status === "accepted") {
            navigate("/learning");
            return;
        }

        // Pending → Do nothing
        if (status === "pending") {
            return;
        }

        // Rejected → Do nothing
        if (status === "rejected") {
            return;
        }

        // New request
        setSelectedSkill(skill);
        setSkillOffered("");
        setMessage("");
    };

    // =========================
    // CLOSE REQUEST FORM
    // =========================

    const closeRequestForm = () => {

        setSelectedSkill(null);
        setSkillOffered("");
        setMessage("");
    };

    // =========================
    // SEND REQUEST
    // =========================

    const sendRequest = async (e) => {

        e.preventDefault();

        if (!skillOffered.trim()) {
            alert(
                "Please enter the skill you can offer."
            );
            return;
        }

        if (!selectedSkill) {
            return;
        }

        if (isMySkill(selectedSkill)) {
            alert(
                "You cannot send a request to your own skill."
            );
            return;
        }

        try {

            setSending(true);

            await API.post(
                "/requests",
                {
                    fromEmail: user.email,

                    toEmail: selectedSkill.ownerEmail,

                    skillOffered: skillOffered,

                    skillWanted: selectedSkill.name,

                    message: message
                }
            );

            alert(
                "Skill request sent successfully!"
            );

            closeRequestForm();

            // Reload requests so the button
            // immediately changes to Pending
            const response =
                await API.get("/requests");

            setRequests(response.data);

        } catch (error) {

            console.log(
                "Error sending request:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to send request."
            );

        } finally {

            setSending(false);
        }
    };

    return (

        <div className="explore-skills-page">

            <Sidebar />

            <main className="dashboard-main">

                {/* HEADER */}

                <div className="explore-header">

                    <div>

                        <p className="explore-label">
                            DISCOVER
                        </p>

                        <h1>
                            Explore Skills
                        </h1>

                        <p>
                            Discover skills shared by other
                            students and find something new to learn.
                        </p>

                    </div>

                </div>

                {/* SEARCH */}

                <div className="explore-search">

                    <span>
                        🔎
                    </span>

                    <input
                        type="text"
                        placeholder="Search skills, categories or levels..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                </div>

                {/* LOADING */}

                {loading && (

                    <div className="explore-message">
                        Loading skills...
                    </div>

                )}

                {/* NO SKILLS */}

                {!loading &&
                    filteredSkills.length === 0 && (

                    <div className="explore-message">

                        <div className="explore-empty-icon">
                            🔍
                        </div>

                        <h2>
                            No Skills Found
                        </h2>

                        <p>
                            Try searching for another skill or category.
                        </p>

                    </div>

                )}

                {/* SKILLS */}

                {!loading &&
                    filteredSkills.length > 0 && (

                    <div className="explore-skills-grid">

                        {filteredSkills.map((skill) => {

                            const status =
                                getButtonStatus(skill);

                            return (

                                <div
                                    className="explore-skill-card"
                                    key={skill._id}
                                >

                                    <div className="explore-card-top">

                                        <div className="explore-skill-icon">
                                            🛠️
                                        </div>

                                        <span className="explore-level">
                                            {skill.level}
                                        </span>

                                    </div>

                                    <h2>
                                        {skill.name}
                                    </h2>

                                    <p className="explore-category">
                                        {skill.category}
                                    </p>

                                    <p className="explore-description">
                                        {skill.description}
                                    </p>

                                    <div className="explore-owner">

                                        <span>
                                            Shared by
                                        </span>

                                        <strong>
                                            {skill.ownerEmail}
                                        </strong>

                                    </div>

                                    {/* BUTTON */}
                                    {/* Hide button for skill owner */}

                                    {!isMySkill(skill) && (

                                        <div className="explore-card-actions">

                                            <button
                                                className={
                                                    status === "accepted"
                                                        ? "skill-button-accepted"
                                                        : status === "rejected"
                                                        ? "skill-button-rejected"
                                                        : ""
                                                }

                                                onClick={() =>
                                                    openRequestForm(skill)
                                                }

                                                disabled={
                                                    status === "pending" ||
                                                    status === "rejected"
                                                }
                                            >

                                                {status === "accepted"
                                                    ? "✓ Already Available"
                                                    : status === "pending"
                                                    ? "⏳ Request Pending"
                                                    : status === "rejected"
                                                    ? "✕ Request Rejected"
                                                    : "Request Skill"}

                                            </button>

                                        </div>

                                    )}

                                </div>

                            );
                        })}

                    </div>

                )}

                {/* REQUEST POPUP */}

                {selectedSkill && (

                    <div className="request-form-overlay">

                        <div className="request-form-box">

                            <div className="request-form-header">

                                <div>

                                    <p>
                                        SKILL EXCHANGE
                                    </p>

                                    <h2>
                                        Request{" "}
                                        {selectedSkill.name}
                                    </h2>

                                </div>

                                <button
                                    className="request-close-button"
                                    onClick={closeRequestForm}
                                >
                                    ×
                                </button>

                            </div>

                            <div className="request-selected-skill">

                                <span>
                                    Skill you want to learn
                                </span>

                                <strong>
                                    {selectedSkill.name}
                                </strong>

                                <small>
                                    Shared by{" "}
                                    {selectedSkill.ownerEmail}
                                </small>

                            </div>

                            <form onSubmit={sendRequest}>

                                <label>
                                    Skill You Can Offer
                                </label>

                                <input
                                    type="text"
                                    placeholder="Example: Java, Photoshop, HTML..."
                                    value={skillOffered}
                                    onChange={(e) =>
                                        setSkillOffered(e.target.value)
                                    }
                                />

                                <label>
                                    Message
                                </label>

                                <textarea
                                    placeholder="Write a short message..."
                                    value={message}
                                    onChange={(e) =>
                                        setMessage(e.target.value)
                                    }
                                />

                                <div className="request-form-actions">

                                    <button
                                        type="button"
                                        className="request-cancel-button"
                                        onClick={closeRequestForm}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="request-send-button"
                                        disabled={sending}
                                    >
                                        {sending
                                            ? "Sending..."
                                            : "Send Request"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

            </main>

        </div>

    );
}

export default ExploreSkills;
