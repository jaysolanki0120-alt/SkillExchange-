import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {

    const [activeSection, setActiveSection] = useState("home");

    useEffect(() => {

        const handleScroll = () => {

            const sections = [
                "home",
                "skills",
                "about",
                "contact"
            ];

            let currentSection = "home";

            sections.forEach((section) => {

                const element = document.getElementById(section);

                if (element) {

                    const sectionTop = element.offsetTop - 120;

                    if (window.scrollY >= sectionTop) {
                        currentSection = section;
                    }

                }

            });

            setActiveSection(currentSection);
        };

        window.addEventListener("scroll", handleScroll);

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };

    }, []);

    return (
        <nav className="navbar">

            <div className="navbar-logo">
                Skill Exchange
            </div>

            <div className="navbar-links">

                <a
                    href="#home"
                    className={activeSection === "home" ? "active" : ""}
                >
                    Home
                </a>

                <a
                    href="#skills"
                    className={activeSection === "skills" ? "active" : ""}
                >
                    My Skills
                </a>

                <a
                    href="#about"
                    className={activeSection === "about" ? "active" : ""}
                >
                    About
                </a>

                <a
                    href="#contact"
                    className={activeSection === "contact" ? "active" : ""}
                >
                    Contact
                </a>

                <Link to="/login">
                    Login
                </Link>

                <Link to="/register" className="navbar-join">
                    Join Now
                </Link>

            </div>

        </nav>
    );
}

export default Navbar;