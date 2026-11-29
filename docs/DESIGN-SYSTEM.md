# Design foundation

The approved dimensional blue/cyan T and founder-supplied wordmark are used unchanged apart from resizing/format conversion. Do not replace them with a newly drawn symbol.

- Foundation: deep navy `#0A1F44`, electric blue `#007BFF`, cyan `#00D4FF`, light blue-gray `#E6EEF8`, white. Dark website surfaces extend this with `#060D1B`, `#0A1425`, and restrained borders. Dark-mode foreground/muted colors are light variants for contrast, not the suggested light-mode `#101828`.
- Typography: system Arial/Helvetica/sans-serif; no external font request. Heading scale uses responsive `clamp`, with page/hero H1, section H2, and card H3. Monospace only for illustrative code. Default text line-height 1.6; longer copy 1.85–1.9.
- Spacing: mostly 4px multiples, 12px/20px card gaps, responsive 20px/32px/48px page gutters, maximum content widths 1240/1320px. Section spacing 57px mobile, 70px tablet, 92px desktop.
- Shape: restrained 6–12px corners, larger app/brand treatments only where appropriate. Surface depth is subtle; no continuous glowing cards.
- Components: `ButtonLink`, `TextLink`, `Eyebrow`, `PageHeading`, `CheckItem`, `ServiceIcon`, `CTA`, Header/Footer, FAQ native disclosure, labelled form fields, panel, notice/warning, empty state, gate state, progress steps, status region, filter controls. Lucide icons are consistent; supplied T is the brand icon.
- Loading: a supplied T and static skeletons; no fake data or animated progress pretending to complete an upload. Critical status and validation feedback uses semantic live regions.
- Breakpoints: 1180, 980, 700, 370px; additional wide layout above 1500px. Mobile navigation and stacking are tested in Chromium; no full real-device certification yet.
- Accessibility: skip link, visible keyboard focus, associated input labels, native disclosure interaction, text errors, reduced-motion override, consistent current-page/pressed/step semantics. Automated axe testing supplements, not replaces, manual review.
- Interactive patterns not required by Phase 1 (data tables, admin dialogs, realtime chat toasts, private-file progress) must be built and tested with their real future feature rather than shown as inert controls.

The concept UI cards are deliberately illustrative. Their tiny simulated app content is artwork within a clearly labelled concept preview; no simulated inner control is presented as an interactive application button.

## Visual polish · 29 November 2026

- Two generated abstract studies complement, never replace, the approved brand: a metallic blue/cyan ribbon and floating glass/azure layers. No people, fictitious offices, clients, badges or invented metrics. Originals/provenance: `assets/generated/`; responsive deliverables: `public/art/`.
- `DecorativeArt` uses empty alt text, responsive picture sources (720px mobile / 1440px desktop), explicit 16:9 dimensions and lazy loading for secondary placements. All four WebP derivatives total 76,404 bytes (about 75 KiB). The hero background is eager with low fetch priority, not a competing high-priority content image.
- The craft study pairs a decorative artwork with keyboard-usable native pressed buttons and a polite/atomic content region. No essential information depends on animation or seeing the artwork. There is no automatic tab rotation.
- Motion uses CSS transform/opacity only: slow drift, floating labels, process highlight, quiet cursor opacity and an orbital dot. There is no live network activity or status represented by these effects. No animation dependency, video, canvas, flashing or scroll-jacking.
- The homepage pause/play control pauses all decorative CSS animations in the shared experience wrapper. State is session-in-memory only, not a cookie/localStorage preference. OS reduced-motion is observed dynamically with `useSyncExternalStore` and CSS fallback; reduced motion wins over play. With scripting disabled, CSS motion is disabled and the pause control is hidden.
- Hover border/icon details are progressive decoration. Public content remains statically rendered. Next.js static export and lazy Firebase Auth initialization stay unchanged.
- Checked desktop 1440px and mobile 390px homepage screenshots; additional 360px browser coverage checks responsive artwork, selected-button accessibility and no horizontal overflow. Browser/automated checks do not establish full real-device or assistive-technology certification.

- Static-export regression guard: do not restore a root `loading.tsx` that leaves pre-rendered content in hidden React stream segments. No-JavaScript browser checks cover homepage, catalogue, work/about and a service detail. Keep actual asynchronous loading states local to their feature.
