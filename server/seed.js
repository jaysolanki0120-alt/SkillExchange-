const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Skill = require("./models/Skill");
const LearningContent = require("./models/LearningContent");
const Request = require("./models/Request");

const users = [
    {
        name: "Admin",
        email: "admin@skillexchange.com",
        password: "Admin@123",
        role: "admin"
    },
    {
        name: "Rahul",
        email: "rahul@example.com",
        password: "Student@123",
        role: "student"
    },
    {
        name: "Priya",
        email: "priya@example.com",
        password: "Student@123",
        role: "student"
    },
    {
        name: "Aarav",
        email: "aarav@example.com",
        password: "Student@123",
        role: "student"
    }
];

const skills = [
    {
        name: "Web Development",
        category: "Development",
        level: "Intermediate",
        description:
            "Build modern websites using HTML, CSS and JavaScript.",
        ownerEmail: "rahul@example.com"
    },
    {
        name: "React.js",
        category: "Development",
        level: "Intermediate",
        description:
            "Create modern component-based applications with React.",
        ownerEmail: "priya@example.com"
    },
    {
        name: "Java",
        category: "Programming",
        level: "Intermediate",
        description:
            "Learn Java programming and object-oriented concepts.",
        ownerEmail: "aarav@example.com"
    },
    {
        name: ".NET Programming",
        category: "Programming",
        level: "Advanced",
        description:
            "Learn VB.NET, ASP.NET, ADO.NET and database connectivity.",
        ownerEmail: "rahul@example.com"
    },
    {
        name: "Graphic Design",
        category: "Design",
        level: "Intermediate",
        description:
            "Learn creative design principles and digital graphics.",
        ownerEmail: "priya@example.com"
    },
    {
        name: "Photography",
        category: "Creative",
        level: "Beginner",
        description:
            "Learn photography basics, composition and lighting.",
        ownerEmail: "aarav@example.com"
    }
];

const learningContents = [
    {
        skillName: "Web Development",
        description:
            "Learn the fundamentals of modern web development and create responsive websites.",
        difficulty: "Intermediate",
        topics: [
            "HTML",
            "CSS",
            "JavaScript",
            "Responsive Design"
        ],
        videos: [
            {
                title: "Web Development Tutorial",
                url: "https://www.youtube.com/results?search_query=web+development+tutorial"
            }
        ],
        resources: [
            {
                title: "MDN Web Docs",
                url: "https://developer.mozilla.org/"
            }
        ]
    },
    {
        skillName: "React.js",
        description:
            "Learn React.js and build modern interactive user interfaces.",
        difficulty: "Intermediate",
        topics: [
            "Components",
            "Props",
            "State",
            "Hooks",
            "React Router"
        ],
        videos: [
            {
                title: "React.js Tutorial",
                url: "https://www.youtube.com/results?search_query=react.js+tutorial"
            }
        ],
        resources: [
            {
                title: "React Official Documentation",
                url: "https://react.dev/"
            }
        ]
    },
    {
        skillName: "Java",
        description:
            "Learn Java programming, OOP concepts and application development.",
        difficulty: "Intermediate",
        topics: [
            "Variables",
            "Classes and Objects",
            "Inheritance",
            "Polymorphism",
            "Exception Handling"
        ],
        videos: [
            {
                title: "Java Programming Tutorial",
                url: "https://www.youtube.com/results?search_query=java+programming+tutorial"
            }
        ],
        resources: [
            {
                title: "Java Documentation",
                url: "https://docs.oracle.com/en/java/"
            }
        ]
    },
    {
        skillName: ".NET Programming",
        description:
            "Learn VB.NET, ASP.NET, ADO.NET and database connectivity.",
        difficulty: "Advanced",
        topics: [
            "VB.NET",
            "ASP.NET",
            "ADO.NET",
            "Database Connectivity",
            "Web Forms"
        ],
        videos: [
            {
                title: ".NET Programming Tutorial",
                url: "https://www.youtube.com/results?search_query=.NET+programming+tutorial"
            }
        ],
        resources: [
            {
                title: "Microsoft .NET Documentation",
                url: "https://dotnet.microsoft.com/learn/dotnet/what-is-dotnet"
            }
        ]
    },
    {
        skillName: "Graphic Design",
        description:
            "Learn the basic principles of graphic design and visual communication.",
        difficulty: "Intermediate",
        topics: [
            "Color Theory",
            "Typography",
            "Layout",
            "Branding",
            "Visual Design"
        ],
        videos: [
            {
                title: "Graphic Design Tutorial",
                url: "https://www.youtube.com/results?search_query=graphic+design+tutorial"
            }
        ],
        resources: [
            {
                title: "Canva Design School",
                url: "https://www.canva.com/designschool/"
            }
        ]
    },
    {
        skillName: "Photography",
        description:
            "Learn photography fundamentals including composition and lighting.",
        difficulty: "Beginner",
        topics: [
            "Camera Basics",
            "Composition",
            "Lighting",
            "Exposure",
            "Photo Editing"
        ],
        videos: [
            {
                title: "Photography Tutorial",
                url: "https://www.youtube.com/results?search_query=photography+for+beginners"
            }
        ],
        resources: [
            {
                title: "Photography Basics",
                url: "https://www.adobe.com/creativecloud/photography/discover/photography-basics.html"
            }
        ]
    }
];

const requests = [
    {
        fromEmail: "priya@example.com",
        toEmail: "rahul@example.com",
        skillOffered: "Graphic Design",
        skillWanted: "Web Development",
        message: "I can teach graphic design and would like to learn web development.",
        status: "pending"
    },
    {
        fromEmail: "aarav@example.com",
        toEmail: "priya@example.com",
        skillOffered: "Java",
        skillWanted: "React.js",
        message: "I would like to exchange Java knowledge for React.js.",
        status: "accepted"
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        // Clear old data
        await User.deleteMany({});
        await Skill.deleteMany({});
        await LearningContent.deleteMany({});
        await Request.deleteMany({});

        console.log("Old data cleared");

        // Hash user passwords
        const hashedUsers = [];

        for (const user of users) {
            const hashedPassword = await bcrypt.hash(
                user.password,
                10
            );

            hashedUsers.push({
                ...user,
                password: hashedPassword
            });
        }

        // Insert users
        await User.insertMany(hashedUsers);

        // Insert skills
        await Skill.insertMany(skills);

        // Insert learning content
        await LearningContent.insertMany(learningContents);

        // Insert requests
        await Request.insertMany(requests);

        console.log("=================================");
        console.log("DATABASE SEEDED SUCCESSFULLY");
        console.log("=================================");
        console.log("");
        console.log("Admin Login:");
        console.log("Email: admin@skillexchange.com");
        console.log("Password: Admin@123");
        console.log("");
        console.log("Student Login:");
        console.log("Email: rahul@example.com");
        console.log("Password: Student@123");
        console.log("");
        console.log("Student Login:");
        console.log("Email: priya@example.com");
        console.log("Password: Student@123");
        console.log("");
        console.log("Student Login:");
        console.log("Email: aarav@example.com");
        console.log("Password: Student@123");
        console.log("");
        console.log("Skills: 6");
        console.log("Learning Contents: 6");
        console.log("Requests: 2");
        console.log("=================================");

        await mongoose.connection.close();

    } catch (error) {
        console.log("Database Seed Error:");
        console.log(error.message);
    }
};

seedDatabase();