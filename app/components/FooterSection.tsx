"use client";

import { ArrowUpRight } from "./ContactIcons";

const EMAIL = "suhailnisha970@gmail.com";

const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "leetcode", label: "LeetCode" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

const socials = [
  { label: "GitHub", href: "https://github.com/suhail970" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/suhail970/" },
  { label: "LeetCode", href: "https://leetcode.com/u/Abdul_Gafoor_Suhail970/" },
];

const tools = [
  "Java",
  "Python",
  "React",
  "Spring Boot",
  "MySQL",
  "n8n",
  "AI Agents",
  "Docker",
  "Git",
  "Tailwind CSS",
  "REST APIs",
  "JavaScript",
];

function scrollTo(id: string) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
  document.getElementById(id)?.scrollIntoView({ behavior });
}

export default function FooterSection() {
  const year = new Date().getFullYear();

  return (
    <footer className="cf-footer">
      <div className="cf-footer__card">
        <span className="cf-footer__stamp" aria-hidden="true">
          SUHAIL — {year}
        </span>

        <div className="cf-footer__statement">
          <span className="cf-line">BUILDER</span>
          <span className="cf-line cf-serif">by instinct.</span>
        </div>

        <div className="cf-footer__cols">
          <div className="cf-footer__col">
            <span className="cf-footer__label">Pages</span>
            {nav.map((item) => (
              <a
                key={item.id}
                className={`cf-footer__link${item.id === "projects" ? " cf-footer__link--accent" : ""}`}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="cf-footer__col cf-footer__col--right">
            <span className="cf-footer__label">Elsewhere</span>
            {socials.map((social) => (
              <a
                key={social.label}
                className="cf-footer__link"
                href={social.href}
                target="_blank"
                rel="noreferrer"
              >
                {social.label}
              </a>
            ))}
          </div>

          <div className="cf-footer__cta">
            <a className="cf-btn cf-btn--big" href={`mailto:${EMAIL}`}>
              Start a conversation <ArrowUpRight className="cf-arrow" size={16} />
            </a>
          </div>
        </div>

        <div className="cf-footer__marquee" aria-hidden="true">
          <div className="cf-footer__marquee-track">
            {[0, 1].map((group) => (
              <div className="cf-footer__group" key={group}>
                {tools.map((tool) => (
                  <span className="cf-footer__logo" key={`${group}-${tool}`}>
                    {tool}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="cf-footer__legal">
          <span>© {year} S. Abdul Gafoor Suhail. All frames reserved.</span>
          <div className="cf-footer__legal-links">
            <a
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                scrollTo("home");
              }}
            >
              Back to top ↑
            </a>
            <a href="#contact">Privacy</a>
            <a href="#contact">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
