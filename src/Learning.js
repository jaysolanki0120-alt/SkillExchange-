
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./Learning.css";

function Learning() {
    const navigate = useNavigate();

    // Stable user object to prevent infinite API requests
    const [user] = useState(() =>
        JSON.parse(localStorage.getItem("user"))
    );

    const [learningContent, setLearningContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadLearningContent = useCallback(async () => {
        if (!user) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            // Get all requests
            const requestResponse = await API.get("/requests");

            // Get all skills
            const skillResponse = await API.get("/skills");

            const allRequests = requestResponse.data || [];
            const allSkills = skillResponse.data || [];

            // Only accepted requests where the logged-in user
            // is the learner who sent the request
            const acceptedRequests = allRequests.filter(
                (request) =>
                    request.status === "accepted" &&
                    request.fromEmail?.toLowerCase() ===
                        user.email?.toLowerCase()
            );

            // Find the original skill for each accepted request
            const myLearning = acceptedRequests
                .map((request) => {
                    const skill = allSkills.find(
                        (item) =>
                            item.ownerEmail?.toLowerCase() ===
                                request.toEmail?.toLowerCase() &&
                            item.name?.toLowerCase() ===
                                request.skillWanted?.toLowerCase()
                    );

                    if (!skill) {
                        return null;
                    }

                    return {
                        ...skill,
                        requestId: request._id
                    };
                })
                .filter(Boolean);

            setLearningContent(myLearning);

        } catch (error) {
            console.log("Error loading learning content:", error);

            setError(
                error.response?.data?.message ||
                    "Unable to load your learning content. Please try again."
            );

        } finally {
            setLoading(false);
        }

    }, [user, navigate]);

    useEffect(() => {
        loadLearningContent();
    }, [loadLearningContent]);

    return (
        <div className="learning-page">
            <Sidebar />

            <main className="dashboard-main">

                <div className="learning-header">
                    <p className="learning-label">LEARNING</p>

                    <h1>My Learning</h1>

                    <p>
                        Learn new skills using the learning content
                        provided by the platform.
                    </p>
                </div>

                {loading && (
                    <div className="learning-message">
                        Loading learning content...
                    </div>
                )}

                {!loading && error && (
                    <div className="learning-message">
                        <h2>Something went wrong</h2>
                        <p>{error}</p>
                    </div>
                )}

                {!loading && !error && learningContent.length === 0 && (
                    <div className="learning-message">

                        <div className="learning-empty-icon">
                            📚
                        </div>

                        <h2>No Learning Content Available</h2>

                        <p>
                            Once a skill owner accepts your request,
                            the skill and its learning content will
                            appear here.
                        </p>

                    </div>
                )}

                {!loading && !error && learningContent.length > 0 && (
                    <div className="learning-grid">

                        {learningContent.map((content) => (

                            <div
                                className="learning-card"
                                key={content.requestId}
                            >

                                <div className="learning-card-top">

                                    <div className="learning-icon">
                                        📚
                                    </div>

                                    <span className="difficulty-badge">
                                        {content.level || "Not specified"}
                                    </span>

                                </div>

                                <h2>{content.name}</h2>

                                <p className="learning-description">
                                    {content.description}
                                </p>

                                <div className="learning-topics">

                                    <h3>Skill Details</h3>

                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {content.category || "Not specified"}
                                    </p>

                                    <p>
                                        <strong>Level:</strong>{" "}
                                        {content.level || "Not specified"}
                                    </p>

                                    <p>
                                        <strong>Skill Owner:</strong>{" "}
                                        {content.ownerEmail}
                                    </p>

                                </div>

                                {content.videoUrl && (
                                    <div className="learning-links">

                                        <h3>Learning Video</h3>

                                        <a
                                            href={content.videoUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="learning-link"
                                        >
                                            ▶ Watch Learning Video
                                        </a>

                                    </div>
                                )}

                                {content.contentUrl && (
                                    <div className="learning-links">

                                        <h3>Learning Resource</h3>

                                        <a
                                            href={content.contentUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="learning-link"
                                        >
                                            🔗 Open Learning Resource
                                        </a>

                                    </div>
                                )}

                                {!content.videoUrl &&
                                    !content.contentUrl && (
                                        <p className="learning-description">
                                            The owner has not added any
                                            learning links for this skill.
                                        </p>
                                    )}

                            </div>

                        ))}

                    </div>
                )}

            </main>
        </div>
    );
}

export default Learning;
