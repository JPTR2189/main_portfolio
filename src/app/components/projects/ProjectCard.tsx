import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../../types";
import { PREMIUM_EASE } from "../../constants/animation";
import { ProjectLogo } from "./ProjectDetailPanel";

interface ProjectCardProps {
  project: Project;
  index: number;
  onClick: () => void;
}

/** Compact card of a project outside the carousel. Clicking it opens the project in a window. */
export function ProjectCard({ project, index, onClick }: ProjectCardProps) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.08, duration: 0.7, ease: PREMIUM_EASE }}
      onClick={onClick}
      aria-haspopup="dialog"
      className="group relative flex items-start gap-4 sm:gap-5 p-5 sm:p-6 text-left rounded-2xl bg-gradient-to-br from-[#171717] via-[#111111] to-[#0A0A0A] border border-[#262626] hover:border-[var(--accent)] focus-visible:border-[var(--accent)] transition-colors duration-500"
      style={{ "--accent": project.accentColor } as CSSProperties}
    >
      {/* The project's color glows faintly in the corner on hover */}
      <div
        className="absolute -left-20 -top-20 w-56 h-56 rounded-full blur-[90px] opacity-0 group-hover:opacity-[0.12] transition-opacity duration-700 pointer-events-none"
        style={{ backgroundColor: project.accentColor }}
      />
      <ProjectLogo project={project} className="w-14 h-14" />
      <div className="relative min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4
              className="text-lg sm:text-xl tracking-tight text-[#F5F5F5] group-hover:text-[var(--accent)] transition-colors duration-300"
              style={{ fontWeight: 600 }}
            >
              {project.title}
            </h4>
            <p className="text-sm text-[#8C8C8C]">
              {project.subtitle} · {project.date}
            </p>
          </div>
          <ArrowUpRight
            size={20}
            className="shrink-0 mt-1 text-[#737373] group-hover:text-[var(--accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-[color,transform] duration-300"
          />
        </div>
        <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#A3A3A3] line-clamp-2">
          {project.description}
        </p>
      </div>
    </motion.button>
  );
}
