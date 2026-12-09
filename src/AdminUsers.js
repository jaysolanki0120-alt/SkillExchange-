
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import AdminSidebar from "./AdminSidebar";
import "./AdminUsers.css";

function AdminUsers() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const ADMIN_EMAIL = "admin@skillexchange.com";

    // CHECK ADMIN LOGIN
    useEffect(() => {
        const adminLoggedIn = localStorage.getItem("adminLoggedIn");

        if (adminLoggedIn !== "true") {
            navigate("/admin-login");
            return;
        }

        loadUsers();
    }, [navigate]);

    // LOAD USERS
    const loadUsers = async () => {
        try {
            setLoading(true);

            const response = await API.get("/auth/users");
            setUsers(response.data);
        } catch (error) {
            console.log("Error loading users:", error);
        } finally {
            setLoading(false);
        }
    };

    // DELETE USER
    const handleDeleteUser = async (userId, userName, userEmail) => {
        if (userEmail.toLowerCase() === ADMIN_EMAIL) {
            alert("Admin account cannot be deleted.");
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${userName}?`
        );

        if (!confirmDelete) return;

        try {
            setProcessingId(userId);

            await API.delete(`/auth/users/${userId}`);

            alert("User deleted successfully!");
            await loadUsers();
        } catch (error) {
            console.log("Delete User Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete user."
            );
        } finally {
            setProcessingId(null);
        }
    };

    // BLOCK / UNBLOCK USER
    const handleBlockToggle = async (
        userId,
        userName,
        userEmail,
        isBlocked
    ) => {
        if (userEmail.toLowerCase() === ADMIN_EMAIL) {
            alert("Admin account cannot be blocked.");
            return;
        }

        const action = isBlocked ? "unblock" : "block";

        const confirmAction = window.confirm(
            `Are you sure you want to ${action} ${userName}?`
        );

        if (!confirmAction) return;

        try {
            setProcessingId(userId);

            await API.put(`/auth/users/${userId}/${action}`);

            alert(
                isBlocked
                    ? "User unblocked successfully!"
                    : "User blocked successfully!"
            );

            await loadUsers();
        } catch (error) {
            console.log("Block/Unblock Error:", error);

            alert(
                error.response?.data?.message ||
                `Unable to ${action} user.`
            );
        } finally {
            setProcessingId(null);
        }
    };

    // SEARCH USERS
    const filteredUsers = users.filter((user) => {
        const searchText = search.toLowerCase().trim();

        return (
            user.name?.toLowerCase().includes(searchText) ||
            user.email?.toLowerCase().includes(searchText) ||
            user.role?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="admin-users-page">

            {/* SHARED ADMIN SIDEBAR */}
            <AdminSidebar activePage="users" />

            {/* MAIN CONTENT */}
            <main className="admin-users-main">

                <div className="admin-users-header">
                    <div>
                        <p>ADMINISTRATION</p>

                        <h1>Registered Users</h1>

                        <span>
                            Manage students registered on the Skill Exchange Platform.
                        </span>
                    </div>
                </div>

                {/* SEARCH */}
                <div className="admin-users-search">
                    <span>🔎</span>

                    <input
                        type="text"
                        placeholder="Search users by name, email or role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* LOADING */}
                {loading && (
                    <div className="admin-users-message">
                        <div>👥</div>
                        <h2>Loading Users...</h2>
                        <p>Please wait...</p>
                    </div>
                )}

                {/* NO USERS FOUND */}
                {!loading && filteredUsers.length === 0 && (
                    <div className="admin-users-message">
                        <div>👥</div>
                        <h2>No Users Found</h2>
                        <p>No users match your search.</p>
                    </div>
                )}

                {/* USERS TABLE */}
                {!loading && filteredUsers.length > 0 && (
                    <div className="admin-users-table-wrapper">

                        <table className="admin-users-table">

                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Registered</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => {
                                    const isAdmin =
                                        user.email?.toLowerCase() === ADMIN_EMAIL;

                                    return (
                                        <tr key={user._id}>

                                            {/* USER NAME */}
                                            <td>
                                                <div className="admin-user-info">
                                                    <div className="admin-user-avatar">
                                                        {user.name
                                                            ?.charAt(0)
                                                            ?.toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>{user.name}</strong>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* EMAIL */}
                                            <td>
                                                <span className="admin-user-email">
                                                    {user.email}
                                                </span>
                                            </td>

                                            {/* ROLE */}
                                            <td>
                                                <span
                                                    className={
                                                        user.role === "admin"
                                                            ? "admin-role admin-role-admin"
                                                            : "admin-role"
                                                    }
                                                >
                                                    {user.role}
                                                </span>
                                            </td>

                                            {/* STATUS */}
                                            <td>
                                                {isAdmin ? (
                                                    <span className="admin-user-active">
                                                        Active
                                                    </span>
                                                ) : user.blocked ? (
                                                    <span className="admin-user-blocked">
                                                        Blocked
                                                    </span>
                                                ) : (
                                                    <span className="admin-user-active">
                                                        Active
                                                    </span>
                                                )}
                                            </td>

                                            {/* REGISTRATION DATE */}
                                            <td>
                                                <span className="admin-user-date">
                                                    {user.createdAt
                                                        ? new Date(
                                                            user.createdAt
                                                        ).toLocaleDateString()
                                                        : "-"}
                                                </span>
                                            </td>

                                            {/* ACTIONS */}
                                            <td>
                                                {isAdmin ? (
                                                    <button
                                                        className="admin-user-protected"
                                                        disabled
                                                    >
                                                        🔒 Protected
                                                    </button>
                                                ) : (
                                                    <div className="admin-user-actions">

                                                        <button
                                                            className={
                                                                user.blocked
                                                                    ? "admin-user-unblock"
                                                                    : "admin-user-block"
                                                            }
                                                            disabled={
                                                                processingId === user._id
                                                            }
                                                            onClick={() =>
                                                                handleBlockToggle(
                                                                    user._id,
                                                                    user.name,
                                                                    user.email,
                                                                    user.blocked
                                                                )
                                                            }
                                                        >
                                                            {processingId === user._id
                                                                ? "Updating..."
                                                                : user.blocked
                                                                ? "🔓 Unblock"
                                                                : "🚫 Block"}
                                                        </button>

                                                        <button
                                                            className="admin-user-delete"
                                                            disabled={
                                                                processingId === user._id
                                                            }
                                                            onClick={() =>
                                                                handleDeleteUser(
                                                                    user._id,
                                                                    user.name,
                                                                    user.email
                                                                )
                                                            }
                                                        >
                                                            {processingId === user._id
                                                                ? "..."
                                                                : "🗑 Delete"}
                                                        </button>

                                                    </div>
                                                )}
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

export default AdminUsers;
