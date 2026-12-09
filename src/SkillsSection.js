import { useEffect, useState } from "react";
import API from "./api";
import "./SkillsSection.css";

function SkillsSection() {

    const [skills, setSkills] = useState([]);

    useEffect(() => {

        const fetchSkills = async () => {

            try {

                const response = await API.get("/skills");

                setSkills(response.data);

            } catch (error) {

                console.log("Failed to load skills");

            }

        };

        fetchSkills();

    }, []);

    return (
        <section className="skills-section">

            <div className="skills-heading">

                <p>EXPLORE SKILLS</p>

                <h2>
                    Discover Skills You Can
                    <span> Learn & Share.</span>
                </h2>

                <div className="skills-description">
                    Explore different skills shared by students
                    and find something new to learn.
                </div>

            </div>


            <div className="skills-grid">

                {skills.map((skill) => (

                    <div className="skill-card" key={skill._id}>

                        <div className="skill-icon">
                            ✦
                        </div>

                        <h3>
                            {skill.name}
                        </h3>

                        <p>
                            {skill.description}
                        </p>

                        <span>
                            {skill.level}
                        </span>

                    </div>

                ))}

            </div>

        </section>
    );
}

export default SkillsSection;