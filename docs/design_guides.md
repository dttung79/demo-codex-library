# Demo Library Web — Design Guidelines

## 1. Brand Narrative & Design Principles
- **Identity**: Combine trustworthiness of institutional libraries with approachability of a personal collection. Convey clarity, organization, and gentle vibrancy.
- **Personality Keywords**: Organized, friendly, thoughtful, bilingual-aware (PT/EN), tech-enabled yet human.
- **UX Tenets**: Content-first layouts, strong hierarchy, generous whitespace, obvious primary actions, bilingual UI readiness, and accessibility conformance.

## 2. Color System
| Token | HEX | Usage | Notes |
| --- | --- | --- | --- |
| `--color-bg-base` | `#FFFFFF` | App backgrounds, cards, forms | Ensure 4:1 contrast with text.
| `--color-bg-hero` | `#CFF2F5` | Highlight bands (hero, callouts) | Supports the optimistic cloud-based narrative.
| `--color-bg-soft` | `#F8FEFF` | Input backgrounds, subtle panels | Pairs with medium gray borders.
| `--color-bg-alt` | `#F6F6F6` | Sidebars, secondary surfaces | Adds separation without harsh lines.
| `--color-text-default` | `#03151E` | Primary headings, body copy | Meets WCAG against all light backgrounds.
| `--color-text-subtle` | `#5E8396` | Secondary copy, placeholders | Use for muted explanatory text.
| `--color-text-inverse` | `#FFFFFF` | Text on accent surfaces | For buttons, accent cards.
| `--color-accent-primary` | `#4BC1D2` | Call-to-action buttons, icons, active pills | Primary brand accent; maintain prominence.
| `--color-accent-primary-light` | `#5CCFE0` | Hover states, filled pills | 12% lighten of primary accent.
| `--color-accent-secondary` | `#0096B5` | Links, data highlights | Higher saturation for link emphasis.
| `--color-danger` | `#D24B4B` | Destructive actions (delete item) | Use sparingly with generous whitespace.
| `--color-warning` | `#F3BA44` (approx.) | Alert badges, progress states | Derived from dashboard chart fills.
| `--color-neutral-200` | `#DEDEDE` | Dividers, card strokes | 1px border weight standard.
| `--color-neutral-400` | `#8A8A8A` | Icons, inactive controls | Keep 60% opacity for disabled states.
| `--gradient-testimonials` | `linear-gradient(180deg, #CFF2F5 0%, #EAF3F4 100%)` | Feature/testimonial blocks | Soft vertical blend for emphasis.

**Application Rules**
- Maintain at least 8:1 contrast between `--color-text-default` and backgrounds for headings; 4.5:1 for body text.
- Use accent color on one dominant element per viewport (primary CTA or key metric) to preserve hierarchy.
- When overlaying imagery, use `rgba(3,21,30,0.65)` scrims to protect legibility.

## 3. Typography
- **Primary Typeface**: Roboto
  - Headings heavy (weight 900) and body regular/300.
  - Type scale (desktop reference):
    - H1 72/72, tracking 0, weight 900 (`#03151E`).
    - H2 54.4/54, weight 900 (hero secondary content).
    - H3 48/58, weight 900, left-aligned.
    - H4 28.8/28, weight 700 (form section titles).
    - Body L 28.8/46 (light, lead paragraphs).
    - Body M 20.8/33 (default paragraphs and lists).
    - Small 14/25 (input labels, helper text).
- **Secondary Typeface**: Inter
  - Used in search placeholders, charts, data labels. Reserve for UI chrome & analytics contexts.
- **Usage Guidance**
  - Headings center-aligned in marketing contexts; left-aligned inside app shells.
  - Enforce max 70 characters per line for body copy; adjust container width as needed.
  - Maintain consistent casing: Title Case for headings, sentence case for body and helper text.

## 4. Layout & Grid
- **Desktop Canvas**: Designed for 1440–1920px width; content containers at 1120–1200px.
- **Spacing System**: Base unit 8px; hero sections use 80, 150, 200px vertical padding increments.
- **Grids**
  - Marketing pages: 12-column grid, 120px gutters (Figma’s `grid-container` frames).
  - App shell: Split layout with 235px fixed sidebar + flexible content area (min 1024px width).
- **Sections**
  - Hero/CTA blocks: full-width color band with 80px top + 200px bottom padding; central columnized content.
  - Feature rows: Alternating text-image pairs; maintain 60/40 split and 30px gutters.
  - Dashboard cards: 772px card width, 17px internal padding, 30px vertical spacing.

## 5. Navigation & Information Architecture
- **Global Navbar**
  - Height: 90px, background `#FFFFFF` or `#CFF2F5` variant depending on page.
  - Logo width 150px left-aligned; right-aligned nav links (Roboto 19.2, weight 400).
  - Primary ghost buttons: border `#4BC1D2`, radius 200px, 11px vertical padding.
- **Sidebar (Dashboard)**
  - Width 235px, background `#F6F6F6`.
  - Active item style: filled accent `#FFFFFF` text `#03151E`, icon `#4BC1D2`.
  - List spacing: 12px vertical; group headings optional.
- **Tabular Content**
  - Logos grid uses 5 columns with 20px gaps; maintain consistent row heights (133.75px from Figma table).

## 6. Components
- **Buttons**
  - Primary: Filled accent (`#4BC1D2`), text `#FFFFFF`, radius 8–12px (rounded for forms, pill for marketing).
  - Secondary: Ghost with 2px accent border, text accent, white background.
  - Destructive: Filled `#D24B4B`, text `#FFFFFF`, confirm with dialog.
- **Forms**
  - Inputs: Height 50px, padding 14px horizontal, background `#F8FEFF`, border `#BAD7E3`, radius 4px.
  - Labels: Roboto 14/25, `#03151E`; helper text 13/21, `#333333` at 60% opacity.
  - Segment toggles (Item type): pill radio buttons with `#0075FF` active fill.
  - CTAs: Full-width buttons for major forms (register/login) to ensure clarity.
- **Cards & List Items**
  - Library listing cards: 215x300 cover container, drop shadow `0 5px 20px -8 rgba(27,84,112,0.6)` and radius 6px.
  - Use semi-transparent media type badge overlay (70% opacity) for category icons.
- **Tables & Metrics**
  - Data cards: H5 heading 22.4 bold, number 32 bold, center aligned.
  - Charts: ApexCharts embed styling — maintain dark neutral labels (`#373D3F`), lighten grid lines (#E0E0E0).

## 7. Imagery & Iconography
- **Imagery**
  - Use high-resolution photography with neutral palette; pair with subtle drop shadows (20px blur, 15% navy tint).
  - Maintain rounded corners (10px) for hero imagery and 4px for covers.
- **Illustrations/Testimonial Graphics**
  - Integrate vectors with gradient backgrounds to break monotony in testimonial blocks.
- **Icons**
  - Source simple outlined icons with consistent stroke weight; recolor to `#4BC1D2` or `#03151E`.
  - Maintain 20px bounding box for UI icons; align to 2px grid.

## 8. Motion & Interaction
- Hover states: lighten fill by 12% (`#5CCFE0` for accent) and add 2px shadow offset.
- Focus states: 2px outline `#0075FF` with 4px corner radius; ensure visible on both light and dark surfaces.
- Loading states: prefer subtle shimmering placeholders using gradient animating between `#F8FEFF` and `#EAF3F4`.
- Micro-interactions: sidebar active indicator slides with 200ms ease-in-out.

## 9. Accessibility & Internationalization
- Minimum tap target 44x44px, applied across buttons, pagination, and filter pills.
- Prepare for additional locales (e.g., Portuguese) while keeping English copy as the default experience.
- Support keyboard navigation: maintain logical tab order, especially in multi-section forms.
- Use descriptive alt text for book covers and hero imagery.
- Ensure dynamic data visualizations have textual summaries (e.g., “Harry Potter Collection — 1 item added in 2023”).

## 10. Content Voice & Copy Guidelines
- Tone: Informative yet enthusiastic; highlight simplicity and benefits of digital cataloging.
- Preferred CTA verbs: “Get started”, “Sign in”, “Add items”, “Publish”.
- Lead paragraphs should briefly describe value propositions within two sentences (~140 characters each line).
- Helper copy should clarify constraints (e.g., “Upload JPG, PNG, or GIF files. 20 MB max.”) and avoid jargon.

## 11. Responsive Considerations
- Collapse 12-column marketing grid into 6 columns (≥768px) and single column on mobile with 24px side padding.
- Sidebar transitions to top nav drawer below 1024px; ensure active state highlight persists.
- Hero headings scale down to 42px on tablets and 32px on mobile while maintaining 1.2 line height.
- Buttons stack vertically on mobile forms with 16px spacing.

## 12. Implementation Checklist
- [ ] Apply color tokens across both Next.js frontend and NestJS admin styles.
- [ ] Import Roboto & Inter via self-hosted fonts to minimize CLS.
- [ ] Create reusable components: `Hero`, `FeatureRow`, `Testimonial`, `DashboardCard`, `FormField`.
- [ ] Configure tailwind/SCSS spacing scale based on 8px increments with documented exceptions (80, 150, 200).
- [ ] Document chart color palette in analytics module for consistent reporting.

## 13. Governance
- Maintain this guideline file alongside design tokens; update when Figma source changes.
- Run visual regression (Percy/Loki) on hero, dashboard, and form flows after style updates.
- Include designers in PR review for UI-impacting changes.
