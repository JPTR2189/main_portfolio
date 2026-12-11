import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import type { Project } from "../../types";
import { PREMIUM_EASE } from "../../constants/animation";
import { useLanguage } from "../../i18n/LanguageContext";
import { ProjectDetailPanel } from "./ProjectDetailPanel";

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

/**
 * A project's full details in a window over the page: the same panel the carousel shows.
 * Full screen on phones, a centered window on wider screens.
 */
export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { t } = useLanguage();
  const windowRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close on Escape or click outside; lock page scroll while open; give focus back to the card on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        // Keeps the carousel behind the window from changing projects.
        event.stopPropagation();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (windowRef.current && !windowRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-[60] flex items-center justify-center sm:p-6 lg:p-10 bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        ref={windowRef}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.4, ease: PREMIUM_EASE }}
        className="w-full max-w-5xl h-full sm:h-auto sm:max-h-full overflow-y-auto overscroll-contain bg-[#0A0A0A] sm:bg-transparent"
      >
        {/* Close button: above the panel at first, then stays at the top while reading. */}
        <div className="sticky top-0 z-30 flex justify-end p-3 sm:px-0 sm:pt-0 sm:pb-3 pointer-events-none">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.projects.closeModal}
            className="pointer-events-auto flex items-center justify-center w-11 h-11 rounded-full bg-[#171717]/90 backdrop-blur border border-[#404040] text-[#F5F5F5] shadow-lg shadow-black/40 hover:border-[#FACC15] hover:text-[#FACC15] transition-colors duration-300"
          >
            <X size={20} />
          </button>
        </div>
        <div className="px-3 pb-3 sm:p-0">
          <ProjectDetailPanel project={project} />
        </div>
      </motion.div>
    </motion.div>
  );
}
