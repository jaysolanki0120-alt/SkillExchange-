import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./AddSkill.css";

function AddSkill() {

    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        level: "",
        description: "",
        contentUrl: "",
        videoUrl: ""
    });

    const [loading, setLoading] = useState(false);


    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!user) {
            navigate("/login");
            return;
        }

        if (
            !formData.name ||
            !formData.category ||
            !formData.level ||
            !formData.description
        ) {
            alert("Please fill all required fields.");
            return;
        }

        try {

            setLoading(true);

            await API.post("/skills", {
                ...formData,
                ownerEmail: user.email
            });

            alert("Skill added successfully!");

            navigate("/my-skills");

        } catch (error) {

            console.log("Error adding skill:", error);

            alert("Unable to add skill.");

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="add-skill-page">

            <Sidebar />


            <main className="dashboard-main">

                <div className="add-skill-header">

                    <p className="add-skill-label">
                        SKILLS
                    </p>

                    <h1>
                        Add New Skill
                    </h1>

                    <p>
                        Share your knowledge and help other students learn.
                    </p>

                </div>


                <div className="add-skill-card">

                    <form onSubmit={handleSubmit}>


                        {/* SKILL NAME */}

                        <div className="form-group">

                            <label>
                                Skill Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Example: React.js"
                                value={formData.name}
                                onChange={handleChange}
                            />

                        </div>


                        {/* CATEGORY */}

                        <div className="form-group">

                            <label>
                                Category
                            </label>

                            <input
                                type="text"
                                name="category"
                                placeholder="Example: Web Development"
                                value={formData.category}
                                onChange={handleChange}
                            />

                        </div>


                        {/* LEVEL */}

                        <div className="form-group">

                            <label>
                                Skill Level
                            </label>

                            <select
                                name="level"
                                value={formData.level}
                                onChange={handleChange}
                            >

                                <option value="">
                                    Select Skill Level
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

                        </div>


                        {/* DESCRIPTION */}

                        <div className="form-group">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                placeholder="Describe what you can teach..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="5"
                            />

                        </div>


                        {/* CONTENT URL */}

                        <div className="form-group">

                            <label>
                                Learning Resource URL
                            </label>

                            <input
                                type="url"
                                name="contentUrl"
                                placeholder="https://example.com"
                                value={formData.contentUrl}
                                onChange={handleChange}
                            />

                        </div>


                        {/* VIDEO URL */}

                        <div className="form-group">

                            <label>
                                Video URL
                            </label>

                            <input
                                type="url"
                                name="videoUrl"
                                placeholder="https://youtube.com/..."
                                value={formData.videoUrl}
                                onChange={handleChange}
                            />

                        </div>


                        {/* BUTTONS */}

                        <div className="form-buttons">

                            <button
                                type="button"
                                className="cancel-button"
                                onClick={() => navigate("/my-skills")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-skill-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Saving..."
                                    : "Save Skill"
                                }

                            </button>

                        </div>


                    </form>

                </div>

            </main>

        </div>

    );

}

export default AddSkill;