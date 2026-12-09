const mongoose = require("mongoose");
require("dotenv").config();

const Skill = require("./models/Skill");

const updateSkills = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");

        await Skill.updateOne(
            { name: "Web Development" },
            { $set: { ownerEmail: "rahul@example.com" } }
        );

        await Skill.updateOne(
            { name: "React.js" },
            { $set: { ownerEmail: "priya@example.com" } }
        );

        await Skill.updateOne(
            { name: "Java" },
            { $set: { ownerEmail: "aarav@example.com" } }
        );

        await Skill.updateOne(
            { name: ".NET Programming" },
            { $set: { ownerEmail: "rahul@example.com" } }
        );

        await Skill.updateOne(
            { name: "Graphic Design" },
            { $set: { ownerEmail: "priya@example.com" } }
        );

        await Skill.updateOne(
            { name: "Photography" },
            { $set: { ownerEmail: "aarav@example.com" } }
        );

        console.log("Skill owners updated successfully!");

        await mongoose.connection.close();

    } catch (error) {
        console.log("Error:");
        console.log(error.message);
    }
};

updateSkills();