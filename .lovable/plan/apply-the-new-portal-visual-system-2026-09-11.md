# Apply the new portal visual system

## Scope
- Replace the existing Fraunces, IBM Plex Sans, and JetBrains Mono typography with DM Sans and the requested fallbacks and weights.
- Replace the warm paper, pine, clay, and ink palette with the supplied teal, coral, cool-slate, red, border, and surface tokens in light and dark modes.
- Add the supplied gradients, shadows, radius, and transition values as reusable semantic tokens.
- Update existing portal presentation classes that reference the old accent names so navigation, status markers, panels, and admin actions use the new semantic colors consistently.
- Preserve all current pages, content, permissions, and behavior.

## Technical details
- Load DM Sans from the supplied Google Fonts URL in the document head.
- Define the palette in the global Tailwind v4 theme using HSL-compatible CSS variables.
- Keep headings at weight 600 with -0.02em letter spacing; body text stays regular with normal tracking.
- Verify the preview build and inspect the main portal screens at the current viewport for readable contrast and layout stability.
