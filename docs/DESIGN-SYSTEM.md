# Phase 1 design foundation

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
