import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import "./AdminAddLearning.css";

function AdminAddLearning() {

    const navigate = useNavigate();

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

    }, [navigate]);


    /* =========================
       LOAD SKILLS FROM MONGODB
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
       SUBMIT FORM
    ========================= */

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!skillName) {

            alert(
                "Please select a skill."
            );

            return;
        }

        if (
            !description.trim()
        ) {

            alert(
                "Please enter description."
            );

            return;
        }


        try {

            setSaving(true);


            /* TOPICS */

            const topicArray =
                topics
                    .split(",")
                    .map((topic) =>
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


            /* SAVE TO MONGODB */

            await API.post(
                "/learning",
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
                "Learning content added successfully!"
            );


            navigate(
                "/admin-learning"
            );


        } catch (error) {

            console.log(
                "Error adding learning content:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to add learning content."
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


    return (

        <div className="admin-add-learning-page">


            {/* =========================
                SIDEBAR
            ========================= */}

            <aside className="admin-add-learning-sidebar">

                <div className="admin-add-learning-logo">

                    SkillExchange

                    <span>
                        ADMIN PANEL
                    </span>

                </div>


                <nav className="admin-add-learning-menu">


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

                <div className="admin-add-learning-bottom">


                    <button
                        onClick={() =>
                            navigate("/")
                        }
                    >
                        ← Visit Website
                    </button>


                    <button
                        className="admin-add-learning-logout"
                        onClick={handleLogout}
                    >
                        🚪 Logout
                    </button>


                </div>

            </aside>


            {/* =========================
                MAIN
            ========================= */}

            <main className="admin-add-learning-main">


                {/* HEADER */}

                <div className="admin-add-learning-header">

                    <div>

                        <p>
                            ADMINISTRATION
                        </p>

                        <h1>
                            Add Learning Content
                        </h1>

                        <span>
                            Create learning material for students.
                        </span>

                    </div>


                    <button
                        className="admin-back-button"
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
                    className="admin-learning-form"
                    onSubmit={handleSubmit}
                >


                    {/* BASIC INFORMATION */}

                    <div className="admin-form-section">

                        <h2>
                            Basic Information
                        </h2>

                        <p>
                            Enter the main details of the learning content.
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


                        <label>
                            Description
                        </label>


                        <textarea
                            placeholder="Enter a description of this learning content..."
                            value={description}
                            onChange={(e) =>
                                setDescription(
                                    e.target.value
                                )
                            }
                        />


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

                    <div className="admin-form-section">

                        <h2>
                            Video Resource
                        </h2>

                        <p>
                            Add a video that students can use for learning.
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

                    <div className="admin-form-section">

                        <h2>
                            Learning Resource
                        </h2>

                        <p>
                            Add documentation or another useful resource.
                        </p>


                        <label>
                            Resource Title
                        </label>


                        <input
                            type="text"
                            placeholder="Example: Official React Documentation"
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


                    {/* FORM BUTTONS */}

                    <div className="admin-form-actions">


                        <button
                            type="button"
                            className="admin-form-cancel"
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
                            className="admin-form-save"
                            disabled={saving}
                        >

                            {saving
                                ? "Saving..."
                                : "Save Learning Content"}

                        </button>


                    </div>

                </form>

            </main>

        </div>
    );
}

export default AdminAddLearning;