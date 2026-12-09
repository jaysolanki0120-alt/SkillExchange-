import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();

    const storedUser = JSON.parse(localStorage.getItem("user"));

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        bio: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // LOAD PROFILE
    const loadProfile = useCallback(async () => {
        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            const response = await API.get(
                `/auth/profile/${storedUser.email}`
            );

            setProfile(response.data);
        } catch (error) {
            console.log("Error loading profile:", error);
        } finally {
            setLoading(false);
        }
    }, [storedUser, navigate]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        setProfile((previousProfile) => ({
            ...previousProfile,
            [e.target.name]: e.target.value
        }));
    };

    // SAVE PROFILE
    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const response = await API.put(
                `/auth/profile/${storedUser.email}`,
                {
                    name: profile.name,
                    bio: profile.bio
                }
            );

            setProfile(response.data);

            localStorage.setItem(
                "user",
                JSON.stringify(response.data)
            );

            alert("Profile updated successfully.");
        } catch (error) {
            console.log("Error updating profile:", error);

            alert("Unable to update profile.");
        } finally {
            setSaving(false);
        }
    };

    // LOADING SCREEN
    if (loading) {
        return (
            <div className="profile-page">
                <Sidebar />

                <main className="dashboard-main">
                    <div className="profile-message">
                        Loading profile...
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <Sidebar />

            <main className="dashboard-main">

                {/* PROFILE HEADER */}
                <div className="profile-header">
                    <p className="profile-label">
                        ACCOUNT
                    </p>

                    <h1>
                        My Profile
                    </h1>

                    <p>
                        Manage your personal information and profile details.
                    </p>
                </div>

                <div className="profile-layout">

                    {/* PROFILE CARD */}
                    <div className="profile-card">

                        <div className="profile-avatar-large">
                            {profile.name
                                ? profile.name.charAt(0).toUpperCase()
                                : "U"}
                        </div>

                        <h2>
                            {profile.name}
                        </h2>

                        <p>
                            {profile.email}
                        </p>

                        <span className="profile-role">
                            {profile.role || "student"}
                        </span>

                    </div>

                    {/* EDIT PROFILE */}
                    <div className="profile-form-card">

                        <h2>
                            Profile Information
                        </h2>

                        <p className="profile-form-description">
                            Update your basic profile information.
                        </p>

                        <form onSubmit={handleSave}>

                            {/* NAME */}
                            <div className="profile-form-group">
                                <label>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={profile.name || ""}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* EMAIL */}
                            <div className="profile-form-group">
                                <label>
                                    Email
                                </label>

                                <input
                                    type="email"
                                    value={profile.email || ""}
                                    disabled
                                />
                            </div>

                            {/* BIO */}
                            <div className="profile-form-group">
                                <label>
                                    Bio
                                </label>

                                <textarea
                                    name="bio"
                                    value={profile.bio || ""}
                                    onChange={handleChange}
                                    placeholder="Tell others a little about yourself..."
                                    rows="5"
                                />
                            </div>

                            {/* SAVE BUTTON */}
                            <button
                                type="submit"
                                className="save-profile-button"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                        </form>

                    </div>

                </div>

            </main>
        </div>
    );
}

export default Profile;