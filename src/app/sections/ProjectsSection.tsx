import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PREMIUM_EASE } from "../constants/animation";
import { projectsByLanguage } from "../data/projects";
import { useLanguage } from "../i18n/LanguageContext";
import { ProjectCarousel } from "../components/projects/ProjectCarousel";
import { ProjectCard } from "../components/projects/ProjectCard";
import { ProjectModal } from "../components/projects/ProjectModal";

/** The open project's id lives in the URL hash, so a link can point at it and Back closes it. */
const idFromHash = () => decodeURIComponent(window.location.hash.slice(1));

export function ProjectsSection() {
  const { language, t } = useLanguage();
  const projects = projectsByLanguage[language];
  const featured = projects
    .filter((project) => project.featured)
    .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));
  const others = projects.filter((project) => !project.featured);
  const [openId, setOpenId] = useState(idFromHash);
  const openProject = others.find((project) => project.id === openId);

  useEffect(() => {
    const handlePopState = () => setOpenId(idFromHash());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const open = (id: string) => {
    window.history.pushState({ project: id }, "", `#${id}`);
    setOpenId(id);
  };

  const close = () => {
    if (window.history.state?.project) {
      // Opened here: going back closes it and leaves Back where it was.
      window.history.back();
    } else {
      // Arrived through a link: drop the hash without leaving the page.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setOpenId("");
    }
  };

  return (
    <section id="projects" className="py-14 sm:py-24 scroll-mt-16 sm:scroll-mt-0 px-6 lg:px-12 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: PREMIUM_EASE }}
      >
        <h2
          className="text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#F5F5F5] mb-10 sm:mb-20"
          style={{ fontWeight: 600 }}
        >
          {t.projects.title}
        </h2>
        <ProjectCarousel projects={featured} />
      </motion.div>

      {others.length > 0 && (
        <div className="mt-16 sm:mt-24">
          <motion.h3
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: PREMIUM_EASE }}
            className="text-2xl sm:text-3xl tracking-tight text-[#F5F5F5] mb-6 sm:mb-8"
            style={{ fontWeight: 600 }}
          >
            {t.projects.moreProjects}
          </motion.h3>
          <div className="grid md:grid-cols-2 gap-4">
            {others.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} onClick={() => open(project.id)} />
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {openProject && <ProjectModal key={openProject.id} project={openProject} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}
