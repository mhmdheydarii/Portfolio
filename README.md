# Mohammad Hossein Heydari — Portfolio

Static site: HTML5, CSS3, and vanilla JavaScript. No build step.
Open `index.html` in a browser, or serve the folder with any static server.

## Structure

```
index.html
css/
  style.css         design tokens, base typography, components
  animations.css    keyframes, loader, reduced-motion overrides
  responsive.css    breakpoints: 1200 / 1024 / 640 / 380
js/
  main.js           Lenis smooth scroll, mobile menu, nav state, footer year
  animations.js     GSAP: loader, hero entrance, reveals, parallax, timeline
  interactions.js   nav indicator, custom cursor, magnetic buttons, spotlight
assets/
  icons/favicon.svg
  images/           add og-image.jpg here if you want link previews
  fonts/            optional: self-host Inter, Space Grotesk, JetBrains Mono
```

## Things to edit before publishing

Search `index.html` for these placeholders:

| Placeholder | Where |
|---|---|
| `you@example.com` | hero, mobile menu, contact section, footer |
| `your-username` | GitHub and LinkedIn links |
| `your-domain.com` | canonical URL and Open Graph URL |
| `shop-rest-api`, `property-management`, `reservation-api` | project GitHub links |
| "Open to backend opportunities" | availability indicator in the hero |

Other content to review:

- **Principles** (About), **Focus** areas, and **Journey** entries are written as
  drafts. Rewrite them so they match your own experience.
- Journey entries intentionally have no dates. Add them only if they are accurate.
- Project previews are CSS-only abstractions. Replace them with real screenshots
  in `assets/images/` once you have them.

## Behaviour notes

- Content is fully readable without JavaScript. Animations only activate when
  GSAP loads and the user has not requested reduced motion.
- The custom cursor, magnetic buttons, and project spotlight only run on
  fine-pointer devices.
- Lenis is skipped when reduced motion is requested.
