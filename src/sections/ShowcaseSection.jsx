import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProjectLinks from "../components/ProjectLinks";
import ProjectStatus from "../components/ProjectStatus";
import TitleHeader from "../components/TitleHeader";
gsap.registerPlugin(ScrollTrigger);

const AppShowcase = () => {
  const sectionRef = useRef(null);
  const releaseMindRef = useRef(null);
  const signalistRef = useRef(null);
  const clinicConnectRef = useRef(null);

  useGSAP(() => {
    // Animation for the main section
    gsap.fromTo(
      sectionRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 1.5 },
    );

    // Animations for each app showcase
    const cards = [
      releaseMindRef.current,
      signalistRef.current,
      clinicConnectRef.current,
    ];

    cards.forEach((card, index) => {
      gsap.fromTo(
        card,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay: 0.3 * (index + 1),
          scrollTrigger: {
            trigger: card,
            start: "top bottom-=100",
          },
        },
      );
    });
  }, []);

  return (
    <div id="work" ref={sectionRef} className="app-showcase">
      <div className="w-full">
        <TitleHeader
          sub="💻 Featured Projects"
          title="Turning Ideas Into Reality"
          style={{ marginBottom: "2rem" }}
        />
        <div className="showcaselayout mt-10">
          <div ref={releaseMindRef} className="first-project-wrapper">
            <div className="image-wrapper">
              <img src="/images/ReleaseMind.png" alt="ReleaseMind Interface" />
            </div>
            <div className="text-content">
              <h2>
                ReleaseMind - AI-Powered Software Release Intelligence Platform
              </h2>
              <ProjectStatus status="In Development" />
              <p className="text-white-50 md:text-xl">
                An intelligent release management platform that analyzes code
                changes, test results, and security findings using specialized
                AI agents. Delivers explainable RELEASE, REVIEW, or BLOCK
                recommendations for safer software deployments.
              </p>
              <ProjectLinks
                github="YOUR_RELEASEMIND_GITHUB_URL"
                inDevelopment={true}
              />
            </div>
          </div>

          <div className="project-list-wrapper overflow-hidden">
            <div className="project" ref={signalistRef}>
              <div className="image-wrappers">
                <img src="/images/Signalist.png" alt="Signalist App" />
              </div>
              <h2>Signalist - Stock Market Analytics & Insights Platform</h2>
              <ProjectStatus status="Completed" />
              <p className="text-white-50 md:text-lg">
                A modern stock market analytics platform that brings financial
                insights and market trends into one intuitive dashboard. Explore
                stock performance through interactive charts, sector-wise
                heatmaps, and personalized watchlists.
              </p>
              <ProjectLinks
                github="https://github.com/Darshang45/Signalist"
                live="https://signalist-phi-bice.vercel.app/"
              />
            </div>

            <div className="project" ref={clinicConnectRef}>
              <div className="image-wrappers">
                <img
                  src="/images/Clinic Connect.png"
                  alt="Clinic Connect App"
                />
              </div>
              <h2>
                ClinicConnect - Healthcare & Appointment Management Platform
              </h2>
              <ProjectStatus status="Completed" />
              <p className="text-white-50 md:text-lg">
                A user-friendly healthcare platform designed to simplify access
                to medical services. Discover doctors, explore departments and
                facilities, and conveniently book appointments through an
                intuitive interface.
              </p>
              <ProjectLinks
                github="https://github.com/Darshang45/ClinicConnect"
                live="https://clinic-connect-murex.vercel.app/"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppShowcase;
