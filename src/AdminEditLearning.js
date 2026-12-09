import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "./api";
import "./AdminEditLearning.css";

function AdminEditLearning() {

    const navigate = useNavigate();
    const { id } = useParams();

    const [skills, setSkills] = useState([]);
    const [loadingSkills, setLoadingSkills] = useState(true);

    const [skillName, setSkillName] = useState("");
    const [description, setDescription] = useState("");
    const [difficulty, setDifficulty] = useState("Beginner");
    const [topics, setTopics] = useState("");

    const [videoTitle, setVideoTitle] = useState("");
    const [videoUrl, setVideoUrl] = useState("");

    const [resourceTitle, setResourceTitle] = useState("");
    const [resourceUrl, setResourceUrl] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);


    /* =========================
       CHECK ADMIN LOGIN
    ========================= */

    useEffect(() => {

        const adminLoggedIn =
            localStorage.getItem("adminLoggedIn");

        if (adminLoggedIn !== "true") {

            navigate("/admin-login");

            return;
        }

        loadSkills();
        loadContent();

    }, [id, navigate]);


    /* =========================
       LOAD SKILLS
    ========================= */

    const loadSkills = async () => {

        try {

            const response =
                await API.get("/skills");

            setSkills(response.data);

        } catch (error) {

            console.log(
                "Error loading skills:",
                error
            );

        } finally {

            setLoadingSkills(false);

        }
    };


    /* =========================
       LOAD SELECTED CONTENT
    ========================= */

    const loadContent = async () => {

        try {

            const response =
                await API.get("/learning");

            const contents =
                response.data;

            const content =
                contents.find(
                    (item) =>
                        item._id === id
                );

            if (!content) {

                alert(
                    "Learning content not found."
                );

                navigate(
                    "/admin-learning"
                );

                return;
            }


            setSkillName(
                content.skillName || ""
            );


            setDescription(
                content.description || ""
            );


            setDifficulty(
                content.difficulty ||
                "Beginner"
            );


            setTopics(
                content.topics
                    ? content.topics.join(", ")
                    : ""
            );


            /* VIDEO */

            if (
                content.videos &&
                content.videos.length > 0
            ) {

                setVideoTitle(
                    content.videos[0].title ||
                    ""
                );

                setVideoUrl(
                    content.videos[0].url ||
                    ""
                );

            } else {

                setVideoTitle("");
                setVideoUrl("");

            }


            /* RESOURCE */

            if (
                content.resources &&
                content.resources.length > 0
            ) {

                setResourceTitle(
                    content.resources[0].title ||
                    ""
                );

                setResourceUrl(
                    content.resources[0].url ||
                    ""
                );

            } else {

                setResourceTitle("");
                setResourceUrl("");

            }

        } catch (error) {

            console.log(
                "Error loading learning content:",
                error
            );

            alert(
                "Unable to load learning content."
            );

            navigate(
                "/admin-learning"
            );

        } finally {

            setLoading(false);

        }
    };


    /* =========================
       UPDATE CONTENT
    ========================= */

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (
            !skillName ||
            !description.trim()
        ) {

            alert(
                "Please select skill and enter description."
            );

            return;
        }


        try {

            setSaving(true);


            /* TOPICS */

            const topicArray =
                topics
                    .split(",")
                    .map(
                        (topic) =>
                            topic.trim()
                    )
                    .filter(
                        (topic) =>
                            topic !== ""
                    );


            /* VIDEO */

            const videos = [];

            if (
                videoTitle.trim() &&
                videoUrl.trim()
            ) {

                videos.push({

                    title:
                        videoTitle.trim(),

                    url:
                        videoUrl.trim()

                });

            }


            /* RESOURCE */

            const resources = [];

            if (
                resourceTitle.trim() &&
                resourceUrl.trim()
            ) {

                resources.push({

                    title:
                        resourceTitle.trim(),

                    url:
                        resourceUrl.trim()

                });

            }


            /* UPDATE MONGODB */

            await API.put(
                `/learning/${id}`,
                {

                    skillName:
                        skillName,

                    description:
                        description.trim(),

                    difficulty:
                        difficulty,

                    topics:
                        topicArray,

                    videos:
                        videos,

                    resources:
                        resources

                }
            );


            alert(
                "Learning content updated successfully!"
            );


            navigate(
                "/admin-learning"
            );

        } catch (error) {

            console.log(
                "Error updating learning content:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to update learning content."
            );

        } finally {

            setSaving(false);

        }
    };


    /* =========================
       LOGOUT
    ========================= */

    const handleLogout = () => {

        localStorage.removeItem(
            "adminLoggedIn"
        );

        navigate(
            "/admin-login"
        );
    };


    /* =========================
       LOADING SCREEN
    ========================= */

    if (loading) {

        return (

            <div className="admin-edit-loading">

                <div>
                    📚
                </div>

                <h2>
                    Loading Learning Content...
                </h2>

            </div>

        );
    }


    return (

        <div className="admin-edit-learning-page">


            {/* =========================
                SIDEBAR
            ========================= */}

            <aside className="admin-edit-learning-sidebar">


                <div className="admin-edit-learning-logo">

                    SkillExchange

                    <span>
                        ADMIN PANEL
                    </span>

                </div>


                <nav className="admin-edit-learning-menu">


                    {/* DASHBOARD */}

                    <button
                        onClick={() =>
                            navigate(
                                "/admin-dashboard"
                            )
                        }
                    >

                        <span>
                            ▣
                        </span>

                        Dashboard

                    </button>


                    {/* LEARNING */}

                    <button
                        className="active"
                        onClick={() =>
                            navigate(
                                "/admin-learning"
                            )
                        }
                    >

                        <span>
                            📚
                        </span>

                        Learning Content

                    </button>


                    {/* SKILLS */}

                    <button
                        onClick={() =>
                            navigate(
                                "/admin-skills"
                            )
                        }
                    >

                        <span>
                            🛠️
                        </span>

                        Skills

                    </button>


                    {/* USERS */}

                    <button>

                        <span>
                            👥
                        </span>

                        Users

                    </button>


                    {/* REQUESTS */}

                    <button>

                        <span>
                            🔄
                        </span>

                        Requests

                    </button>

                </nav>


                {/* SIDEBAR BOTTOM */}

                <div className="admin-edit-learning-bottom">


                    <button
                        onClick={() =>
                            navigate("/")
                        }
                    >
                        ← Visit Website
                    </button>


                    <button
                        className="admin-edit-learning-logout"
                        onClick={handleLogout}
                    >
                        🚪 Logout
                    </button>


                </div>

            </aside>


            {/* =========================
                MAIN CONTENT
            ========================= */}

            <main className="admin-edit-learning-main">


                {/* HEADER */}

                <div className="admin-edit-learning-header">

                    <div>

                        <p>
                            ADMINISTRATION
                        </p>

                        <h1>
                            Edit Learning Content
                        </h1>

                        <span>
                            Update the learning material available to students.
                        </span>

                    </div>


                    <button
                        className="admin-edit-back-button"
                        onClick={() =>
                            navigate(
                                "/admin-learning"
                            )
                        }
                    >
                        ← Back
                    </button>

                </div>


                {/* =========================
                    FORM
                ========================= */}

                <form
                    className="admin-edit-learning-form"
                    onSubmit={handleSubmit}
                >


                    {/* BASIC INFORMATION */}

                    <div className="admin-edit-form-section">

                        <h2>
                            Basic Information
                        </h2>

                        <p>
                            Update the main details of this learning content.
                        </p>


                        {/* SKILL DROPDOWN */}

                        <label>
                            Skill Name
                        </label>


                        <select
                            value={skillName}
                            onChange={(e) =>
                                setSkillName(
                                    e.target.value
                                )
                            }
                            disabled={loadingSkills}
                        >

                            <option value="">
                                {loadingSkills
                                    ? "Loading skills..."
                                    : "Select a skill"}
                            </option>


                            {skills.map(
                                (skill) => (

                                    <option
                                        key={skill._id}
                                        value={skill.name}
                                    >
                                        {skill.name}
                                    </option>

                                )
                            )}

                        </select>


                        {/* DESCRIPTION */}

                        <label>
                            Description
                        </label>


                        <textarea
                            placeholder="Enter a description..."
                            value={description}
                            onChange={(e) =>
                                setDescription(
                                    e.target.value
                                )
                            }
                        />


                        {/* DIFFICULTY */}

                        <label>
                            Difficulty
                        </label>


                        <select
                            value={difficulty}
                            onChange={(e) =>
                                setDifficulty(
                                    e.target.value
                                )
                            }
                        >

                            <option value="Beginner">
                                Beginner
                            </option>

                            <option value="Intermediate">
                                Intermediate
                            </option>

                            <option value="Advanced">
                                Advanced
                            </option>

                        </select>


                        {/* TOPICS */}

                        <label>
                            Topics
                        </label>


                        <input
                            type="text"
                            placeholder="Example: Components, Hooks, Props"
                            value={topics}
                            onChange={(e) =>
                                setTopics(
                                    e.target.value
                                )
                            }
                        />


                        <small>
                            Separate multiple topics using commas.
                        </small>

                    </div>


                    {/* VIDEO */}

                    <div className="admin-edit-form-section">

                        <h2>
                            Video Resource
                        </h2>

                        <p>
                            Update the video students can use for learning.
                        </p>


                        <label>
                            Video Title
                        </label>


                        <input
                            type="text"
                            placeholder="Example: React.js Complete Tutorial"
                            value={videoTitle}
                            onChange={(e) =>
                                setVideoTitle(
                                    e.target.value
                                )
                            }
                        />


                        <label>
                            Video URL
                        </label>


                        <input
                            type="url"
                            placeholder="https://www.youtube.com/..."
                            value={videoUrl}
                            onChange={(e) =>
                                setVideoUrl(
                                    e.target.value
                                )
                            }
                        />

                    </div>


                    {/* RESOURCE */}

                    <div className="admin-edit-form-section">

                        <h2>
                            Learning Resource
                        </h2>

                        <p>
                            Update documentation or another useful resource.
                        </p>


                        <label>
                            Resource Title
                        </label>


                        <input
                            type="text"
                            placeholder="Example: Official Documentation"
                            value={resourceTitle}
                            onChange={(e) =>
                                setResourceTitle(
                                    e.target.value
                                )
                            }
                        />


                        <label>
                            Resource URL
                        </label>


                        <input
                            type="url"
                            placeholder="https://..."
                            value={resourceUrl}
                            onChange={(e) =>
                                setResourceUrl(
                                    e.target.value
                                )
                            }
                        />

                    </div>


                    {/* ACTION BUTTONS */}

                    <div className="admin-edit-form-actions">


                        <button
                            type="button"
                            className="admin-edit-cancel"
                            onClick={() =>
                                navigate(
                                    "/admin-learning"
                                )
                            }
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            className="admin-edit-save"
                            disabled={saving}
                        >

                            {saving
                                ? "Updating..."
                                : "Update Learning Content"}

                        </button>


                    </div>

                </form>

            </main>

        </div>
    );
}

export default AdminEditLearning;