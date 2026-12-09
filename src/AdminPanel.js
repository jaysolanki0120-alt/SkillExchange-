import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./AdminPanel.css";

function AdminPanel() {

    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    const [learningContents, setLearningContents] = useState([]);
    const [loading, setLoading] = useState(true);


    useEffect(() => {

        if (!user) {
            navigate("/login");
            return;
        }

        if (user.role !== "admin") {
            navigate("/dashboard");
            return;
        }

        loadLearningContent();

    }, []);


    const loadLearningContent = async () => {

        try {

            const response = await API.get("/learning");

            setLearningContents(response.data);

        } catch (error) {

            console.log(
                "Error loading learning content:",
                error
            );

        } finally {

            setLoading(false);

        }

    };


    const deleteContent = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this learning content?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            await API.delete(`/learning/${id}`);

            loadLearningContent();

        } catch (error) {

            console.log(
                "Error deleting learning content:",
                error
            );

            alert("Unable to delete learning content.");

        }

    };


    return (

        <div className="admin-page">

            <Sidebar />

            <main className="dashboard-main">

                {/* HEADER */}

                <div className="admin-header">

                    <div>

                        <p className="admin-label">
                            ADMINISTRATION
                        </p>

                        <h1>
                            Admin Panel
                        </h1>

                        <p>
                            Manage learning content for the Skill Exchange Platform.
                        </p>

                    </div>


                    <button
                        className="admin-add-button"
                        onClick={() =>
                            navigate("/admin/add")
                        }
                    >
                        + Add Learning Content
                    </button>

                </div>


                {/* STATS */}

                <div className="admin-stats">

                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            📚
                        </div>

                        <div>

                            <span>
                                Total Content
                            </span>

                            <strong>
                                {learningContents.length}
                            </strong>

                        </div>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            🎥
                        </div>

                        <div>

                            <span>
                                Learning Resources
                            </span>

                            <strong>
                                {learningContents.reduce(
                                    (total, item) =>
                                        total +
                                        (item.videos
                                            ? item.videos.length
                                            : 0),
                                    0
                                )}
                            </strong>

                        </div>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            📝
                        </div>

                        <div>

                            <span>
                                Skills Covered
                            </span>

                            <strong>
                                {new Set(
                                    learningContents.map(
                                        (item) => item.skillName
                                    )
                                ).size}
                            </strong>

                        </div>

                    </div>

                </div>


                {/* CONTENT SECTION */}

                <div className="admin-content-section">

                    <div className="admin-section-header">

                        <div>

                            <h2>
                                Learning Content
                            </h2>

                            <p>
                                Add and manage resources available to students.
                            </p>

                        </div>

                    </div>


                    {loading && (

                        <div className="admin-message">
                            Loading learning content...
                        </div>

                    )}


                    {!loading &&
                        learningContents.length === 0 && (

                        <div className="admin-message">

                            <div className="admin-empty-icon">
                                📚
                            </div>

                            <h3>
                                No Learning Content
                            </h3>

                            <p>
                                Add your first learning resource.
                            </p>

                        </div>

                    )}


                    {!loading &&
                        learningContents.length > 0 && (

                        <div className="admin-content-grid">

                            {learningContents.map((content) => (

                                <div
                                    className="admin-content-card"
                                    key={content._id}
                                >

                                    <div className="admin-card-top">

                                        <span className="admin-skill-icon">
                                            📘
                                        </span>

                                        <span className="admin-difficulty">
                                            {content.difficulty}
                                        </span>

                                    </div>


                                    <h3>
                                        {content.skillName}
                                    </h3>


                                    <p className="admin-description">
                                        {content.description}
                                    </p>


                                    <div className="admin-topics">

                                        {content.topics &&
                                            content.topics
                                                .slice(0, 4)
                                                .map(
                                                    (topic, index) => (

                                                        <span
                                                            key={index}
                                                        >
                                                            {topic}
                                                        </span>

                                                    )
                                                )}

                                    </div>


                                    <div className="admin-card-info">

                                        <span>
                                            🎥{" "}
                                            {content.videos
                                                ? content.videos.length
                                                : 0}{" "}
                                            Videos
                                        </span>

                                        <span>
                                            🔗{" "}
                                            {content.resources
                                                ? content.resources.length
                                                : 0}{" "}
                                            Resources
                                        </span>

                                    </div>


                                    <div className="admin-card-actions">

                                        <button
                                            className="admin-edit-button"
                                            onClick={() =>
                                                navigate(
                                                    `/admin/edit/${content._id}`
                                                )
                                            }
                                        >
                                            Edit
                                        </button>


                                        <button
                                            className="admin-delete-button"
                                            onClick={() =>
                                                deleteContent(
                                                    content._id
                                                )
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </main>

        </div>

    );

}

export default AdminPanel;