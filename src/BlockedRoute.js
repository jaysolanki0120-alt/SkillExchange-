import { Navigate } from "react-router-dom";

function BlockedRoute({ children }) {

    const user =
        JSON.parse(
            localStorage.getItem("user")
        );

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (user.blocked === true) {

        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return children;
}

export default BlockedRoute;