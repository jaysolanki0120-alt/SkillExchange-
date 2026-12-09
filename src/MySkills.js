
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./MySkills.css";

function MySkills() {
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);

    const [editingSkill, setEditingSkill] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        level: "",
        description: "",
        contentUrl: "",
        videoUrl: ""
    });

    // STABLE USER OBJECT
    const [user] = useState(() =>
        JSON.parse(localStorage.getItem("user"))
    );

    // LOAD MY SKILLS
    const loadMySkills = useCallback(async () => {
        if (!user) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const response = await API.get("/skills");

            const mySkills = response.data.filter(
                (skill) =>
                    skill.ownerEmail?.toLowerCase() ===
                    user.email?.toLowerCase()
            );

            setSkills(mySkills);
        } catch (error) {
            console.log("Error loading skills:", error);
        } finally {
            setLoading(false);
        }
    }, [user, navigate]);

    useEffect(() => {
        loadMySkills();
    }, [loadMySkills]);

    // OPEN EDIT FORM
    const handleEdit = (skill) => {
        setEditingSkill(skill);

        setFormData({
            name: skill.name || "",
            category: skill.category || "",
            level: skill.level || "",
            description: skill.description || "",
            contentUrl: skill.contentUrl || "",
            videoUrl: skill.videoUrl || ""
        });
    };

    // CLOSE EDIT FORM
    const closeEditForm = () => {
        setEditingSkill(null);

        setFormData({
            name: "",
            category: "",
            level: "",
            description: "",
            contentUrl: "",
            videoUrl: ""
        });
    };

    // HANDLE FORM INPUTS
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // SAVE UPDATED SKILL
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (
            !formData.name.trim() ||
            !formData.category.trim() ||
            !formData.level ||
            !formData.description.trim()
        ) {
            alert("Please fill in all required fields.");
            return;
        }

        try {
            setSaving(true);

            const response = await API.put(
                `/skills/${editingSkill._id}`,
                {
                    ...formData,
                    ownerEmail: user.email
                }
            );

            const updatedSkill =
                response.data.skill || response.data;

            setSkills((previousSkills) =>
                previousSkills.map((skill) =>
                    skill._id === editingSkill._id
                        ? { ...skill, ...updatedSkill }
                        : skill
                )
            );

            alert("Skill updated successfully!");

            closeEditForm();
        } catch (error) {
            console.log("Error updating skill:", error);

            alert(
                error.response?.data?.message ||
                "Unable to update skill. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE SKILL
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this skill?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await API.delete(`/skills/${id}`);

            setSkills((previousSkills) =>
                previousSkills.filter(
                    (skill) => skill._id !== id
                )
            );
        } catch (error) {
            console.log("Error deleting skill:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete skill."
            );
        }
    };

    return (
        <div className="my-skills-page">

            <Sidebar />

            <main className="dashboard-main">

                {/* HEADER */}

                <div className="my-skills-header">

                    <div>
                        <p className="my-skills-label">
                            SKILLS
                        </p>

                        <h1>My Skills</h1>

                        <p>
                            Manage the skills you have added to the Skill Exchange Platform.
                        </p>
                    </div>

                    <Link
                        to="/add-skill"
                        className="add-skill-button"
                    >
                        + Add Skill
                    </Link>

                </div>

                {/* LOADING */}

                {loading && (
                    <div className="skills-message">
                        Loading your skills...
                    </div>
                )}

                {/* NO SKILLS */}

                {!loading && skills.length === 0 && (
                    <div className="empty-skills">

                        <div className="empty-icon">
                            🛠️
                        </div>

                        <h2>No Skills Added Yet</h2>

                        <p>
                            Add your first skill and start sharing your knowledge.
                        </p>

                        <Link
                            to="/add-skill"
                            className="add-skill-button"
                        >
                            + Add Your First Skill
                        </Link>

                    </div>
                )}

                {/* SKILL CARDS */}

                {!loading && skills.length > 0 && (
                    <div className="my-skills-grid">

                        {skills.map((skill) => (
                            <div
                                className="my-skill-card"
                                key={skill._id}
                            >

                                <div className="skill-card-top">

                                    <div className="skill-card-icon">
                                        🛠️
                                    </div>

                                    <span className="skill-level">
                                        {skill.level}
                                    </span>

                                </div>

                                <h2>{skill.name}</h2>

                                <p className="skill-category">
                                    {skill.category}
                                </p>

                                <p className="skill-description">
                                    {skill.description}
                                </p>

                                <div className="skill-card-footer">

                                    <button
                                        type="button"
                                        className="edit-skill-button"
                                        onClick={() => handleEdit(skill)}
                                        style={{
                                            background: "#3157D5",
                                            color: "#FFFFFF",
                                            border: "none",
                                            padding: "9px 18px",
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                            fontWeight: "600"
                                        }}
                                    >
                                        ✏️ Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-skill-button"
                                        onClick={() =>
                                            handleDelete(skill._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>
                        ))}

                    </div>
                )}

                {/* EDIT SKILL POPUP */}

                {editingSkill && (
                    <div
                        style={{
                            position: "fixed",
                            inset: 0,
                            background: "rgba(0,0,0,0.55)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1000,
                            padding: "20px",
                            overflowY: "auto"
                        }}
                    >

                        <div
                            style={{
                                background: "#FFFFFF",
                                width: "100%",
                                maxWidth: "600px",
                                maxHeight: "90vh",
                                overflowY: "auto",
                                padding: "28px",
                                borderRadius: "16px",
                                boxShadow: "0 15px 45px rgba(0,0,0,0.2)"
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "20px"
                                }}
                            >
                                <div>
                                    <p
                                        style={{
                                            color: "#3157D5",
                                            fontWeight: "700",
                                            fontSize: "12px",
                                            marginBottom: "5px"
                                        }}
                                    >
                                        MANAGE SKILL
                                    </p>

                                    <h2 style={{ margin: 0 }}>
                                        Edit Skill
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeEditForm}
                                    style={{
                                        border: "none",
                                        background: "#F2F4F7",
                                        borderRadius: "8px",
                                        width: "35px",
                                        height: "35px",
                                        fontSize: "22px",
                                        cursor: "pointer"
                                    }}
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleUpdate}>

                                <label>Skill Name *</label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    style={inputStyle}
                                />

                                <label>Category *</label>

                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    style={inputStyle}
                                />

                                <label>Level *</label>

                                <select
                                    name="level"
                                    value={formData.level}
                                    onChange={handleChange}
                                    required
                                    style={inputStyle}
                                >
                                    <option value="">
                                        Select Level
                                    </option>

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

                                <label>Description *</label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    style={{
                                        ...inputStyle,
                                        resize: "vertical"
                                    }}
                                />

                                <label>Learning Resource URL</label>

                                <input
                                    type="url"
                                    name="contentUrl"
                                    value={formData.contentUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com/notes"
                                    style={inputStyle}
                                />

                                <label>Video URL</label>

                                <input
                                    type="url"
                                    name="videoUrl"
                                    value={formData.videoUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com/video"
                                    style={inputStyle}
                                />

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        gap: "12px",
                                        marginTop: "20px",
                                        flexWrap: "wrap"
                                    }}
                                >

                                    <button
                                        type="button"
                                        onClick={closeEditForm}
                                        style={{
                                            padding: "11px 20px",
                                            border: "1px solid #D0D5DD",
                                            background: "#FFFFFF",
                                            borderRadius: "8px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            padding: "11px 22px",
                                            border: "none",
                                            background: "#3157D5",
                                            color: "#FFFFFF",
                                            borderRadius: "8px",
                                            cursor: saving
                                                ? "not-allowed"
                                                : "pointer",
                                            fontWeight: "600"
                                        }}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : "Save Changes"}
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

const inputStyle = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    marginTop: "7px",
    marginBottom: "16px",
    border: "1px solid #D0D5DD",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none"
};

export default MySkills;
