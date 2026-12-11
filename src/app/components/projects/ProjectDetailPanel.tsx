import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { Project } from "../../types";
import { PREMIUM_EASE, STAGGER_DELAY } from "../../constants/animation";
import { useLanguage } from "../../i18n/LanguageContext";
import { splitRoles } from "../../utils/splitRoles";
import { Chip } from "../common/Chip";
import { RoleTag } from "../common/RoleTag";
import { TagLabel } from "../common/TagLabel";
import { ProjectTitle, gradientRingStyle } from "./ProjectTitle";
import { DemoPhone } from "./DemoPhone";

import appStoreBadge from "@/assets/app_store_badge.png";
import githubIcon from "@/assets/github.png";

function SectionLabel({ children, className = "mb-4" }: { children: string; className?: string }) {
  return (
    <h4
      className={`text-sm uppercase tracking-wider ${className}`}
      style={{ fontWeight: 500, color: "#FFFFFF" }}
    >
      {children}
    </h4>
  );
}

/** Badge linking to the project's GitHub repository or App Store page. */
function ProjectLinkBadge({ project }: { project: Project }) {
  const { t } = useLanguage();

  if (project.githubUrl) {
    return (
      <motion.a
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: PREMIUM_EASE }}
        whileHover={{ scale: 1.05 }}
        className="mb-6 sm:mb-0 sm:absolute sm:top-6 sm:right-6 lg:top-8 lg:right-8 z-20 inline-flex items-center gap-3.5 rounded-[10px] bg-white px-3 lg:px-3.5 py-5 h-[42px] shadow-[0_4px_12px_rgba(0,0,0,0.2)] hover:opacity-95 transition duration-200 ease-out cursor-pointer"
      >
        <img src={githubIcon} alt="GitHub" className="h-8 w-auto object-contain" />
        <div className="flex flex-col leading-[1.1]">
          <span className="text-[11px] font-medium text-black">
            {t.projects.availableOn}
          </span>
          <span className="text-[20px] font-semibold text-black">GitHub</span>
        </div>
      </motion.a>
    );
  }

  // Projects made of several apps get one labeled badge per app, side by side.
  // Out of the absolute corner on small screens so the pair doesn't cover the title.
  if (project.storeLinks && project.storeLinks.length > 1) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: PREMIUM_EASE }}
        className="flex gap-3 sm:gap-4 mb-6 lg:mb-0 lg:absolute lg:top-8 lg:right-8 z-20"
      >
        {project.storeLinks.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="flex flex-col items-start gap-2 w-[120px] sm:w-32 lg:w-36 hover:opacity-80 transition-opacity duration-200"
          >
            {link.label && (
              // The badge PNG has a 3px black edge (of 360px) that vanishes on the dark
              // panel, so the label is inset by that share to reach the white, plus 2px
              // so it reads as aligned past the badge's rounded corner.
              <span
                className="flex items-center gap-2 text-xs text-[#A3A3A3] whitespace-nowrap"
                style={{ paddingLeft: "calc(100% * 3 / 360 + 2px)" }}
              >
                {link.icon && (
                  <img src={link.icon} alt="" className="w-5 h-5 rounded-[22%]" />
                )}
                {link.label}
              </span>
            )}
            <img
              src={appStoreBadge}
              alt={`${t.a11y.appStoreBadgeAlt}${link.label ? ` — ${link.label}` : ""}`}
              className="w-full h-auto object-contain"
            />
          </a>
        ))}
      </motion.div>
    );
  }

  // Single badges (this and GitHub) sit above the tags on phones; in the corner they would cover them.
  if (project.storeLinks && project.storeLinks.length > 0) {
    return (
      <motion.a
        href={project.storeLinks[0].url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: PREMIUM_EASE }}
        whileHover={{ scale: 1.05 }}
        className="block mb-6 sm:mb-0 sm:absolute sm:top-6 sm:right-6 lg:top-8 lg:right-8 z-20 w-32 lg:w-36 hover:opacity-80 transition-opacity duration-200"
      >
        <img
          src={appStoreBadge}
          alt={t.a11y.appStoreBadgeAlt}
          className="w-full h-auto object-contain"
        />
      </motion.a>
    );
  }

  return null;
}

/**
 * Horizontal strip of the project's App Store screenshots, shown as published.
 * Capped height and width keep each shot's ratio, so portrait and landscape share the row
 * with similar visual weight.
 * The strip bleeds into the panel padding so it scrolls edge to edge.
 * It only scrolls when the shots don't fit: then arrows next to the label show there is more
 * and step one shot at a time; otherwise the row stays still.
 */
function ProjectScreenshots({ project }: { project: Project }) {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const stripRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ overflows: false, atStart: true, atEnd: true });

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) {
      return;
    }
    const update = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      // A row that only reaches into the panel's side padding still shows whole, so it stays still.
      const slack = parseFloat(getComputedStyle(strip).paddingRight);
      setScroll({ overflows: max > slack, atStart: strip.scrollLeft <= 1, atEnd: strip.scrollLeft >= max - 1 });
    };
    update();
    // Shots load lazily and change the strip's width as they arrive.
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(strip);
    Array.from(strip.children).forEach((child) => resizeObserver.observe(child));
    strip.addEventListener("scroll", update, { passive: true });
    return () => {
      resizeObserver.disconnect();
      strip.removeEventListener("scroll", update);
    };
  }, [project.id]);

  /**
   * Turns a page: next brings the first shot cut off on the right to the start; previous brings the
   * shots hidden on the left back, ending with the one just before the first in view.
   */
  const page = (direction: 1 | -1) => {
    const strip = stripRef.current;
    if (!strip) {
      return;
    }
    const inset = parseFloat(getComputedStyle(strip).paddingLeft);
    const view = strip.clientWidth - inset * 2;
    const shots = Array.from(strip.children as HTMLCollectionOf<HTMLElement>).map((item) => ({
      start: item.offsetLeft - inset,
      end: item.offsetLeft - inset + item.offsetWidth,
    }));
    const left = strip.scrollLeft;
    let target: number | undefined;
    if (direction === 1) {
      target = shots.find((shot) => shot.end > left + view + 1)?.start;
    } else {
      const hidden = shots.filter((shot) => shot.start < left - 1).at(-1);
      target = hidden && shots.find((shot) => shot.start >= hidden.end - view - 1)?.start;
    }
    strip.scrollTo({ left: target ?? (direction === 1 ? strip.scrollWidth : 0), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const screenshots = project.screenshots ?? [];
  if (screenshots.length === 0 && !project.demo) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.33, duration: 0.5, ease: PREMIUM_EASE }}
      className="mb-8"
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <SectionLabel className="mb-0">{t.projects.screenshots}</SectionLabel>
        {/* Phones: the arrows sit by the title, out of the way of the finger swiping the shots. */}
        {scroll.overflows && (
          <div className="flex gap-2 lg:hidden">
            {([-1, 1] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                onClick={() => page(direction)}
                disabled={direction === -1 ? scroll.atStart : scroll.atEnd}
                aria-label={direction === -1 ? t.a11y.previousScreenshots : t.a11y.nextScreenshots}
                className="flex p-3 sm:p-2 rounded-full border border-[#262626] text-[#A3A3A3] hover:text-[#F5F5F5] hover:border-[#404040] disabled:opacity-30 disabled:pointer-events-none transition-[color,border-color,opacity] duration-300"
              >
                {direction === -1 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative">
        <div
          ref={stripRef}
          className={`relative -mx-6 sm:-mx-10 lg:-mx-12 px-6 sm:px-10 lg:px-12 scroll-px-6 sm:scroll-px-10 lg:scroll-px-12 flex items-center gap-4 ${scroll.overflows ? "overflow-x-auto snap-x snap-mandatory pb-3" : "overflow-x-hidden"}`}
        >
          <DemoPhone project={project} />
          {screenshots.map((screenshot, index) => (
            <img
              key={screenshot}
              src={screenshot}
              alt={`${project.title} — ${t.projects.screenshots} ${index + 1}`}
              loading="lazy"
              decoding="async"
              className="max-h-72 lg:max-h-[440px] max-w-[85vw] lg:max-w-[600px] w-auto h-auto shrink-0 snap-start rounded-2xl border border-[#262626]"
            />
          ))}
        </div>
      {/* Desktop: the arrows sit on the strip's edges, over a fade that shows more shots lie that way. */}
      {scroll.overflows &&
        ([-1, 1] as const).map((direction) => {
          const hidden = direction === -1 ? scroll.atStart : scroll.atEnd;
          return (
            <div
              key={direction}
              className={`hidden lg:flex absolute inset-y-0 pb-3 w-24 items-center pointer-events-none transition-opacity duration-300 ${direction === -1 ? "-left-12 justify-start pl-6 bg-gradient-to-r" : "-right-12 justify-end pr-6 bg-gradient-to-l"} from-[#111111] via-[#111111]/70 to-transparent ${hidden ? "opacity-0" : "opacity-100"}`}
            >
              <button
                type="button"
                onClick={() => page(direction)}
                disabled={hidden}
                aria-label={direction === -1 ? t.a11y.previousScreenshots : t.a11y.nextScreenshots}
                className="pointer-events-auto flex items-center justify-center w-11 h-11 rounded-full bg-[#171717]/90 backdrop-blur border border-[#404040] text-[#E5E5E5] shadow-lg shadow-black/40 hover:text-[#FACC15] hover:border-[#FACC15] active:scale-95 disabled:pointer-events-none transition-[color,border-color,transform] duration-300"
              >
                {direction === -1 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/** The project's app icon beside its title; two-app projects show both, overlapped as on the card. */
export function ProjectLogo({ project, className = "w-14 h-14 sm:w-[72px] sm:h-[72px]" }: { project: Project; className?: string }) {
  const iconClass = "rounded-[22%] shadow-[0_6px_18px_rgba(0,0,0,0.45)]";
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.12, duration: 0.5, ease: PREMIUM_EASE }}
      className={`relative shrink-0 ${className}`}
      aria-hidden
    >
      {project.secondary ? (
        <>
          <img
            src={project.secondary.icon}
            alt=""
            className={`absolute right-0 top-0 w-[78%] h-[78%] rotate-[8deg] ${iconClass}`}
          />
          <img
            src={project.icon}
            alt=""
            className={`absolute left-0 bottom-0 w-[78%] h-[78%] -rotate-6 ${iconClass}`}
          />
        </>
      ) : (
        <img src={project.icon} alt="" className={`w-full h-full object-cover ${iconClass}`} />
      )}
    </motion.div>
  );
}

/** Expanded details (description, roles, stack, skills and team) of the active project. */
export function ProjectDetailPanel({ project }: { project: Project }) {
  const { t } = useLanguage();
  const [titleHovered, setTitleHovered] = useState(false);

  // Later sections wait for the staggered items of the previous ones.
  const techStaggerTotal = project.technologies.length * STAGGER_DELAY;
  const skillsStaggerTotal = (project.skills?.length ?? 0) * STAGGER_DELAY;
  const skillsSectionDelay = 0.45 + techStaggerTotal;
  const teamSectionDelay = 0.5 + techStaggerTotal + skillsStaggerTotal;
  const teamMemberBaseDelay = 0.65 + techStaggerTotal + skillsStaggerTotal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: PREMIUM_EASE }}
      className="relative p-6 sm:p-10 lg:p-12 rounded-3xl bg-[#111111] border transition-all duration-500 group"
      style={{ borderColor: "#262626" }}
      onMouseEnter={(event) => {
        // Two-app projects show the gradient ring below instead of a solid border.
        event.currentTarget.style.borderColor = project.secondary
          ? "transparent"
          : project.accentColor;
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.borderColor = "#262626";
      }}
    >
      {project.secondary && (
        <div
          className="absolute -inset-px rounded-3xl p-px pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={gradientRingStyle(project)}
        />
      )}

      <ProjectLinkBadge project={project} />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
        <div className="flex-1">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.4, ease: PREMIUM_EASE }}
            className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4"
          >
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-block px-3 sm:px-4 py-1.5 rounded-full text-xs uppercase tracking-wide sm:tracking-wider whitespace-nowrap"
                  style={{
                    backgroundColor: `${project.accentColor}10`,
                    color: project.accentColor,
                  }}
                >
                  <TagLabel tag={tag} />
                </span>
              ))}
            </div>
            <span className="text-sm text-[#737373]">{project.date}</span>
          </motion.div>
          {/* The logo ties the details to the card above */}
          <div className="flex items-center gap-4 sm:gap-5 mb-6">
            <ProjectLogo project={project} />
            <div className="min-w-0">
              <motion.h3
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, duration: 0.5, ease: PREMIUM_EASE }}
                className="text-4xl lg:text-5xl tracking-tight text-[#F5F5F5] mb-2 transition-colors duration-300"
                style={{ fontWeight: 600 }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.color = project.accentColor;
                  setTitleHovered(true);
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.color = "#F5F5F5";
                  setTitleHovered(false);
                }}
              >
                <ProjectTitle project={project} highlighted={titleHovered} />
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.4, ease: PREMIUM_EASE }}
                className="text-lg text-[#737373]"
              >
                {project.subtitle}
              </motion.p>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5, ease: PREMIUM_EASE }}
        className="text-base sm:text-lg text-[#D4D4D4] leading-relaxed mb-8"
      >
        {project.detailedDescription}
      </motion.p>

      <ProjectScreenshots project={project} />

      {/* My Role */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.4, ease: PREMIUM_EASE }}
        className="mb-8"
      >
        <SectionLabel>{t.projects.myRole}</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {splitRoles(project.role).map((role) => (
            <RoleTag key={role} role={role} />
          ))}
        </div>
      </motion.div>

      {/* Technologies */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4, ease: PREMIUM_EASE }}
        className="mb-8"
      >
        <SectionLabel>{t.projects.technologies}</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((technology, index) => (
            <motion.div
              key={`${project.id}-tech-${index}`}
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                delay: 0.45 + index * STAGGER_DELAY,
                duration: 0.3,
                ease: PREMIUM_EASE,
              }}
            >
              <Chip label={technology} />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Skills */}
      {project.skills && project.skills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: skillsSectionDelay,
            duration: 0.4,
            ease: PREMIUM_EASE,
          }}
          className="mb-8"
        >
          <SectionLabel>{t.projects.skills}</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {project.skills.map((skill, index) => (
              <motion.div
                key={`${project.id}-skill-${index}`}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  delay: skillsSectionDelay + 0.05 + index * STAGGER_DELAY,
                  duration: 0.3,
                  ease: PREMIUM_EASE,
                }}
              >
                <Chip label={skill} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Team */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: teamSectionDelay,
          duration: 0.4,
          ease: PREMIUM_EASE,
        }}
      >
        <SectionLabel>{t.projects.team}</SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {project.team.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: teamMemberBaseDelay + index * 0.06,
                duration: 0.3,
                ease: PREMIUM_EASE,
              }}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#0A0A0A] border border-[#262626]"
            >
              <div>
                <p className="text-sm text-[#F5F5F5]" style={{ fontWeight: 500 }}>
                  {member.name}
                </p>
                <p className="text-xs text-[#737373]">{member.role}</p>
              </div>
              {member.profileUrl && (
                <a
                  href={member.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="p-2 rounded-full hover:bg-[#262626] transition-colors duration-300"
                >
                  <ExternalLink size={14} className="text-[#737373]" />
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
