import Navbar from "./Navbar";
import SkillsSection from "./SkillsSection";
import "./Home.css";


function Home() {
    return (
        <div className="home-page" id="home">

            <Navbar />

            <section className="hero-section">

                <div className="hero-content">

                    <p className="hero-label">
                        SKILL EXCHANGE COMMUNITY
                    </p>

                    <h1>
                        Share Your Skills.
                        <br />
                        <span>Learn Something New.</span>
                    </h1>

                    <p className="hero-text">
                        Connect with students, exchange knowledge,
                        and grow together by sharing what you know.
                    </p>

                    <div className="hero-buttons">
                        <a href="/register" className="primary-btn">
                            Join Community
                        </a>

                        <a href="#how-it-works" className="secondary-btn">
                            How It Works
                        </a>
                    </div>

                </div>

                <div className="hero-card">

                    <div className="hero-card-icon">
                        ✦
                    </div>

                    <h3>
                        Learn. Share. Grow.
                    </h3>

                    <p>
                        Discover useful skills from other students
                        and share your own knowledge with the community.
                    </p>

                    <div className="hero-stats">
                        <div>
                            <strong>100+</strong>
                            <span>Skills</span>
                        </div>

                        <div>
                            <strong>50+</strong>
                            <span>Learners</span>
                        </div>

                        <div>
                            <strong>24/7</strong>
                            <span>Learning</span>
                        </div>
                    </div>

                </div>

            </section>

            <section className="intro-section" id="how-it-works">

                <p className="section-label">
                    HOW IT WORKS
                </p>

                <h2>
                    Exchange Knowledge,
                    <span> Build Connections.</span>
                </h2>

                <p>
                    Skill Exchange Platform makes it easy to share your
                    knowledge and discover new skills from other learners.
                </p>

                <div className="steps-container">

                    <div className="step-card">
                        <div className="step-number">01</div>
                        <h3>Create Your Profile</h3>
                        <p>
                            Tell the community about your skills and
                            what you want to learn.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-number">02</div>
                        <h3>Find a Skill</h3>
                        <p>
                            Explore skills shared by other students
                            and discover learning opportunities.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-number">03</div>
                        <h3>Exchange & Learn</h3>
                        <p>
                            Connect with other learners and exchange
                            knowledge together.
                        </p>
                    </div>

                </div>

            </section>
            <div id="skills">
            <SkillsSection />
            </div>

            <section className="about-section" id="about">

    <div className="about-content">

        <p className="section-label">
            ABOUT THE PLATFORM
        </p>

        <h2>
            Learn From Others.
            <br />
            <span>Share What You Know.</span>
        </h2>

        <p>
            Skill Exchange Platform connects students who want to
            learn new skills with students who already have knowledge
            in those areas.
        </p>

        <p>
            Share your experience, discover new opportunities,
            and build meaningful connections through knowledge exchange.
        </p>

        <a href="/register" className="about-btn">
            Join the Community
        </a>

    </div>


    <div className="about-features">

        <div className="about-feature">
            <div className="feature-number">01</div>

            <div>
                <h3>Share Your Skills</h3>
                <p>
                    Add the skills you know and help other learners.
                </p>
            </div>
        </div>


        <div className="about-feature">
            <div className="feature-number">02</div>

            <div>
                <h3>Discover New Skills</h3>
                <p>
                    Find useful skills and learning opportunities.
                </p>
            </div>
        </div>


        <div className="about-feature">
            <div className="feature-number">03</div>

            <div>
                <h3>Connect & Exchange</h3>
                <p>
                    Connect with students and exchange knowledge.
                </p>
            </div>
        </div>

    </div>

</section>

<section className="contact-section" id="contact">

    <div className="contact-heading">

        <p className="section-label">
            GET IN TOUCH
        </p>

        <h2>
            Have a Question?
            <span> Let's Talk.</span>
        </h2>

        <p>
            Whether you want to learn a new skill, share your knowledge,
            or know more about the platform, we would love to hear from you.
        </p>

    </div>


    <div className="contact-container">

        <div className="contact-info">

            <div className="contact-item">
                <div className="contact-icon">✉</div>

                <div>
                    <h3>Email</h3>
                    <p>hello@skillexchange.com</p>
                </div>
            </div>


            <div className="contact-item">
                <div className="contact-icon">◎</div>

                <div>
                    <h3>Community</h3>
                    <p>Connect with fellow learners</p>
                </div>
            </div>


            <div className="contact-item">
                <div className="contact-icon">?</div>

                <div>
                    <h3>Need Help?</h3>
                    <p>We're here to help you</p>
                </div>
            </div>

        </div>


        <form className="contact-form">

            <div className="form-row">

                <input
                    type="text"
                    placeholder="Your Name"
                />

                <input
                    type="email"
                    placeholder="Your Email"
                />

            </div>

            <input
                type="text"
                placeholder="Subject"
            />

            <textarea
                placeholder="Write your message..."
                rows="5"
            ></textarea>

            <button type="submit">
                Send Message
            </button>

        </form>

    </div>

</section>

<footer className="footer">

    <div className="footer-content">

        <div className="footer-brand">
            <h3>Skill Exchange</h3>

            <p>
                Share your skills, learn something new,
                and grow together with the community.
            </p>
        </div>

        <div className="footer-links">

            <h4>Quick Links</h4>

            <a href="#how-it-works">How It Works</a>
            <a href="#skills">Skills</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>

        </div>

        <div className="footer-links">

            <h4>Account</h4>

            <a href="/login">Login</a>
            <a href="/register">Join Now</a>

        </div>

    </div>

    <div className="footer-bottom">
        <p>© 2026 Skill Exchange Platform. All rights reserved.</p>
    </div>

</footer>


        </div>
    );
}

export default Home;