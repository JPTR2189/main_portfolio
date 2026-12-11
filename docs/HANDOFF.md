# Handoff — portfolio work in progress (2026-11-17)

Talk to the user in PT-BR. Vite + React 18 + Tailwind v4 + motion/react. Deploys: GitHub Pages (push to main) and Vercel (`main-portfolio-zeta-drab.vercel.app`). Confirm before pushing.

## Published in 07b9b7f2 (pushed to main 2026-11-18); mobile layout published in a follow-up commit (user will test on a phone and send feedback)
Mine, ready to commit (assistant renamed to Lumi, files `LumiAssistant.tsx`/`LumiIsland.tsx`; live label width from canvas-measured text; live label glyphs enter left→right and exit edges→center in step with the island shrink; resting sparkle fades in after; live label is text only (no sparkle), 14px, true center (nudges removed). Intro texts: no "testes do Jean", no Xcode/teamwork line, bugCaught "Boa! Agora vou tentar recompilar o projeto.", outro "Perfeito, tudo pronto. Compilando o portfólio…". Miss messages held for reading time via `canProgress` (taps meanwhile only make the bug dodge)):
- `src/app/components/assistant/` — Lumi intro (new): `LumiAssistant.tsx` (script/flow), `LumiIsland.tsx` (Dynamic Island, card, build panel, live activity, sparkle icon), `SiriWave.tsx` (new-Siri light hills, canvas), `LooseBug.tsx` (red bug, escapes 3 tries).
- `App.tsx`: renders `<LumiAssistant onReveal>` when `shouldPlayAssistantIntro()`; page wrapped in keyed `<Fragment>` so it remounts on reveal.
- i18n `assistant` block + `a11y.catchBug` in `pt-BR.ts` / `en-US.ts`.
- Perf: project icons PNG→512px WebP (PNGs `git rm`'d), `projects.shared.ts` imports `.webp`, `about.webp` 900px (282 KB), `loading="lazy"` on about photo, `fetchpriority="high"` on hero photo, `vercel.json` immutable cache for `/assets/*`. Measured first-load images 3.9 MB → 0.9 MB.

NOT mine (another session's WIP, mobile responsiveness) — don't commit/revert blindly: diffs in `Header`, `CarouselCard`, `ProjectCarousel`, `ProjectDetailPanel`, `About/Contact/Hero/Projects/SkillsSection`, and `App.tsx` (`overflow-x-hidden`). To commit only my parts of shared files: `git show HEAD:f | <edit> | git hash-object -w --stdin` + `git update-index --cacheinfo`, then verify the staged tree builds.

## Intro flow (option A, approved)
Island slides to center → greeting → "Aperta o Run?" with full-width Run button (Enter on desktop; auto-run after 10s) → Xcode-like build 0→87% → "Build Failed" (bug) → island rises, bug hunt (escapes 3x, miss messages) → back to center, build 87→100% "Build Succeeded" → teamwork + outro → backdrop folds into island, page revealed. Skip button / Esc anytime. Once per session (sessionStorage `jp-assistant-seen`), off for reduced motion.
After reveal (desktop ≥640px): resting island with yellow sparkle; on scroll it widens ("live") showing nav label (Projetos/Sobre/Contato, Habilidades from h2), wave below text, label nudged `left-[2px]`. Mobile: island leaves.

## Pending / open
- **Projects section redesign (removed 2026-11-24, to be readjusted later).** The user didn't like it, so the section went back to how it was. Tried: controls above the cards (arrows, dots, "1 de 7"), panel tied to the active card by the project's color, glow and a pointer, "Próximo: X →" at the panel's end scrolling back up. It also took out, with it: 24px dot areas, arrow keys only while the carousel is on screen, App Store badges below the title on phones, lighter gray (#8C8C8C) in the panel. Ask what exactly they disliked before retrying. Code: `docs/projects-section-v2.patch` (`git apply` it; needs the keys `projects.counterOf` "de"/"of", `projects.next` "Próximo"/"Next", `a11y.previousProject`, `a11y.nextProject`). Problem behind it: logo card and details look like two unrelated things. Options A/B/C with images: https://claude.ai/artifact/7hT5zhJCmZRuDv4KonvD84 (decisions 4 and 11).
- Coffee Overflow skills, Shiro.'s PT subtitle and the island label going back to the top were fixed and published in d09610d5.
- `LooseBug` hint, language switch in the intro, island docked below 1024px, recommendations at 20s with pause, About in paragraphs, copy e-mail, active nav item and link preview were published on 2026-11-24.
- Decided: keep "Build Failed/Succeeded" in English in PT.
- Later: Shiro & Oh My Grill demo videos (user provides files; same `demo` pattern as Coffee Overflow), ConcursAI recording (user).

## Testing
`npx vite build && npx vite preview --port 4173` → `http://localhost:4173/main_portfolio/`. Videos were recorded with puppeteer-core + Brave headless (CDP screencast → ffmpeg; send GIFs, MP4 didn't open for the user). Scripts lived in the session scratchpad (temporary).
