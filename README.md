# Ande Karthik — Portfolio

**Live site: [karthik-ande-22.github.io/Portfolio](https://karthik-ande-22.github.io/Portfolio/)**

My personal portfolio website. I'm an ECE undergraduate at IIIT Hyderabad and a two-time Software Engineering Intern at Uber, working on backend systems, data pipelines and full-stack development.

The site is a fast, responsive single page with light and dark modes. It is built with plain HTML, CSS and JavaScript: no frameworks, no build step and no dependencies.

## Sections

- **About:** a short introduction with highlights (CGPA, Dean's List, internships, leadership)
- **Experience:** a timeline of my roles at Uber and Virtual Labs
- **Projects:** filterable by category (Full Stack, Systems, Hardware); each project opens to show its details
- **Skills:** languages, frameworks and tools
- **Education:** IIIT Hyderabad and Jawahar Navodaya Vidyalaya, with honors and leadership roles
- **Contact:** email and phone (with copy buttons) and a quick-note form

## Features

- **Light and dark mode:** follows the system setting by default, remembers the visitor's choice and never flashes the wrong theme on load
- **Fixed sidebar:** photo, section navigation that highlights the current section, and links to GitHub, LinkedIn, email and the resume; it becomes a slide-out menu on phones
- **Responsive layout:** container queries adapt every grid to the space beside the sidebar, from wide desktops to phones
- **Project filters and accordion:** filter buttons show their counts, the list animates as you filter, and each project expands smoothly
- **Contact form:** validates input with friendly messages; it opens the visitor's email app, or sends directly through a form service such as Formspree once one is configured
- **Accessible:** semantic HTML, keyboard support, visible focus states, screen-reader announcements and support for reduced-motion settings

## Tech stack

| Part | Details |
|---|---|
| Markup | Semantic HTML5, inline SVG icons |
| Styling | CSS custom properties (theme tokens), CSS Grid, container queries |
| Scripting | Vanilla JavaScript (IntersectionObserver, View Transitions API, Clipboard API) |
| Fonts | Inter and JetBrains Mono (Google Fonts) |

## Project structure

```
.
├── index.html          # all page content
├── css/
│   └── styles.css      # theme tokens, layout and components
├── js/
│   └── main.js         # theme toggle, navigation, filters, accordion, contact form
├── assets/
│   └── profile.jpg     # profile photo
├── ANDE_KARTHIK.pdf    # resume
└── LICENSE             # MIT license (code only)
```

## Run locally

No installation is needed. Serve the folder with any static server, for example:

```bash
python3 -m http.server 5500
```

Then open <http://localhost:5500>.

## Customizing

- **Content:** edit the text in `index.html`
- **Colours:** change the theme tokens at the top of `css/styles.css` (one block for light, one for dark)
- **Photo:** replace `assets/profile.jpg` with a square image
- **Add a project:** copy an `<article class="project">` in the Projects section, give it a new unique `id`, and set `data-category` to `fullstack`, `systems`, `ml` or `hardware`; empty categories stay hidden automatically
- **Contact form:** to receive notes directly, create a form at [formspree.io](https://formspree.io) and put its URL in the form's `data-endpoint` attribute

## License

The **code** (HTML, CSS and JavaScript) is released under the [MIT License](LICENSE). You're welcome to use it as a starting point for your own site.

My **personal content** is not covered by the license and may not be reused: the text about me, my photo (`assets/profile.jpg`) and my resume (`ANDE_KARTHIK.pdf`). Please replace them with your own.

## Contact

- Email: [karthikande26@gmail.com](mailto:karthikande26@gmail.com)
- LinkedIn: [Karthik Ande](https://www.linkedin.com/in/karthik-ande-a90686316/)
- GitHub: [KarthiK-Ande-22](https://github.com/KarthiK-Ande-22)
