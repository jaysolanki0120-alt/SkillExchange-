
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import AdminSidebar from "./AdminSidebar";
import "./AdminSkills.css";

function AdminSkills() {
    const navigate = useNavigate();

    const ADMIN_EMAIL = "admin@skillexchange.com";

    const [skills, setSkills] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [level, setLevel] = useState("");
    const [description, setDescription] = useState("");
    const [contentUrl, setContentUrl] = useState("");
    const [videoUrl, setVideoUrl] = useState("");

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // ADMIN LOGIN CHECK
    useEffect(() => {
        const adminLoggedIn =
            localStorage.getItem("adminLoggedIn");

        if (adminLoggedIn !== "true") {
            navigate("/admin-login");
            return;
        }

        loadSkills();
    }, [navigate]);

    // LOAD SKILLS
    const loadSkills = async () => {
        try {
            setLoading(true);

            const response = await API.get("/skills");

            setSkills(response.data);
        } catch (error) {
            console.log("Error loading skills:", error);
            alert("Failed to load skills.");
        } finally {
            setLoading(false);
        }
    };

    // CHECK ADMIN SKILL
    const isAdminSkill = (skill) => {
        return (
            skill.ownerEmail?.toLowerCase().trim() ===
            ADMIN_EMAIL
        );
    };

    // OPEN ADD FORM
    const openAddForm = () => {
        setEditingId(null);

        setName("");
        setCategory("");
        setLevel("");
        setDescription("");
        setContentUrl("");
        setVideoUrl("");

        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // OPEN EDIT FORM
    const handleEdit = (skill) => {
        if (!isAdminSkill(skill)) {
            alert(
                "Only skills added by admin can be edited."
            );
            return;
        }

        setEditingId(skill._id);

        setName(skill.name || "");
        setCategory(skill.category || "");
        setLevel(skill.level || "");
        setDescription(skill.description || "");
        setContentUrl(skill.contentUrl || "");
        setVideoUrl(skill.videoUrl || "");

        setShowForm(true);

        setTimeout(() => {
            document
                .querySelector(".admin-skill-form")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
        }, 100);
    };

    // CLOSE FORM
    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);

        setName("");
        setCategory("");
        setLevel("");
        setDescription("");
        setContentUrl("");
        setVideoUrl("");
    };

    // SAVE ADMIN SKILL
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !name.trim() ||
            !category.trim() ||
            !level.trim() ||
            !description.trim()
        ) {
            alert("Please fill all required fields.");
            return;
        }

        try {
            setSaving(true);

            const skillData = {
                name: name.trim(),
                category: category.trim(),
                level: level.trim(),
                description: description.trim(),
                contentUrl: contentUrl.trim(),
                videoUrl: videoUrl.trim(),
                ownerEmail: ADMIN_EMAIL
            };

            // UPDATE ADMIN SKILL
            if (editingId) {
                const response = await API.put(
                    `/skills/${editingId}`,
                    skillData
                );

                setSkills(
                    skills.map((skill) =>
                        skill._id === editingId
                            ? response.data.skill
                            : skill
                    )
                );

                alert("Admin skill updated successfully!");
            }

            // ADD ADMIN SKILL
            else {
                const response = await API.post(
                    "/skills",
                    skillData
                );

                setSkills([
                    response.data.skill,
                    ...skills
                ]);

                alert("Admin skill added successfully!");
            }

            closeForm();

        } catch (error) {
            console.log("Save Skill Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to save skill."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE SKILL
    const handleDelete = async (skillId, skillName) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${skillName}"?`
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(skillId);

            await API.delete(`/skills/${skillId}`);

            setSkills(
                skills.filter(
                    (skill) => skill._id !== skillId
                )
            );

            alert("Skill deleted successfully!");

        } catch (error) {
            console.log("Delete Skill Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete skill."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // SEARCH
    const filteredSkills = skills.filter((skill) => {
        const searchText = search.toLowerCase().trim();

        return (
            skill.name?.toLowerCase().includes(searchText) ||
            skill.category?.toLowerCase().includes(searchText) ||
            skill.level?.toLowerCase().includes(searchText) ||
            skill.ownerEmail?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="admin-skills-page">

            {/* SHARED ADMIN SIDEBAR */}
            <AdminSidebar activePage="skills" />

            {/* MAIN CONTENT */}
            <main className="admin-skills-main">

                {/* HEADER */}
                <div className="admin-skills-header">

                    <div>
                        <p>ADMINISTRATION</p>

                        <h1>Manage Skills</h1>

                        <span>
                            Manage skills available on the Skill Exchange Platform.
                        </span>
                    </div>

                    <button
                        className="admin-add-skill-button"
                        onClick={openAddForm}
                    >
                        + Add Admin Skill
                    </button>

                </div>

                {/* ADD / EDIT FORM */}
                {showForm && (

                    <div className="admin-skill-form">

                        <div className="admin-skill-form-header">

                            <div>
                                <p>
                                    {editingId ? "EDIT SKILL" : "ADD SKILL"}
                                </p>

                                <h2>
                                    {editingId
                                        ? "Edit Admin Skill"
                                        : "Add Admin Skill"}
                                </h2>
                            </div>

                            <button
                                className="admin-skill-close"
                                onClick={closeForm}
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="admin-skill-form-group">
                                <label>Skill Name</label>

                                <input
                                    type="text"
                                    placeholder="Example: .NET Programming"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="admin-skill-form-group">
                                <label>Category</label>

                                <input
                                    type="text"
                                    placeholder="Example: Programming"
                                    value={category}
                                    onChange={(e) =>
                                        setCategory(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="admin-skill-form-group">
                                <label>Skill Level</label>

                                <select
                                    value={level}
                                    onChange={(e) =>
                                        setLevel(e.target.value)
                                    }
                                    required
                                >
                                    <option value="">Select Level</option>
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                            </div>

                            <div className="admin-skill-form-group">
                                <label>Description</label>

                                <textarea
                                    placeholder="Describe the skill..."
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    rows="5"
                                    required
                                />
                            </div>

                            <div className="admin-skill-form-group">
                                <label>Learning Content URL</label>

                                <input
                                    type="url"
                                    placeholder="https://example.com/learning"
                                    value={contentUrl}
                                    onChange={(e) =>
                                        setContentUrl(e.target.value)
                                    }
                                />
                            </div>

                            <div className="admin-skill-form-group">
                                <label>Video URL</label>

                                <input
                                    type="url"
                                    placeholder="https://youtube.com/..."
                                    value={videoUrl}
                                    onChange={(e) =>
                                        setVideoUrl(e.target.value)
                                    }
                                />
                            </div>

                            <div className="admin-skill-form-buttons">

                                <button
                                    type="button"
                                    className="admin-skill-cancel"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-skill-save"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                        ? "Update Skill"
                                        : "Add Skill"}
                                </button>

                            </div>

                        </form>

                    </div>
                )}

                {/* SEARCH */}
                <div className="admin-skills-search">

                    <span>🔎</span>

                    <input
                        type="text"
                        placeholder="Search skills, categories, levels or owners..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                </div>

                {/* LOADING */}
                {loading && (
                    <div className="admin-skills-message">
                        <div>🛠️</div>
                        <h2>Loading Skills...</h2>
                        <p>Please wait...</p>
                    </div>
                )}

                {/* NO SKILLS */}
                {!loading && filteredSkills.length === 0 && (
                    <div className="admin-skills-message">
                        <div>🛠️</div>
                        <h2>No Skills Found</h2>
                        <p>No skills match your search.</p>
                    </div>
                )}

                {/* SKILLS TABLE */}
                {!loading && filteredSkills.length > 0 && (

                    <div className="admin-skills-table-wrapper">

                        <table className="admin-skills-table">

                            <thead>
                                <tr>
                                    <th>Skill</th>
                                    <th>Category</th>
                                    <th>Level</th>
                                    <th>Owner</th>
                                    <th>Description</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSkills.map((skill) => {

                                    const adminSkill =
                                        isAdminSkill(skill);

                                    return (
                                        <tr key={skill._id}>

                                            <td>
                                                <div className="admin-skill-name">
                                                    <strong>{skill.name}</strong>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-skill-category">
                                                    {skill.category}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="admin-skill-level">
                                                    {skill.level}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-skill-owner">
                                                    <strong>
                                                        {adminSkill ? "Admin" : "Student"}
                                                    </strong>

                                                    <span>{skill.ownerEmail}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <p className="admin-skill-description">
                                                    {skill.description}
                                                </p>
                                            </td>

                                            <td>
                                                <div className="admin-skill-actions">

                                                    {adminSkill && (
                                                        <button
                                                            className="admin-skill-edit"
                                                            onClick={() =>
                                                                handleEdit(skill)
                                                            }
                                                        >
                                                            ✏️ Edit
                                                        </button>
                                                    )}

                                                    <button
                                                        className="admin-skill-delete"
                                                        disabled={
                                                            deletingId === skill._id
                                                        }
                                                        onClick={() =>
                                                            handleDelete(
                                                                skill._id,
                                                                skill.name
                                                            )
                                                        }
                                                    >
                                                        {deletingId === skill._id
                                                            ? "Deleting..."
                                                            : "🗑 Delete"}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>

                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminSkills;
