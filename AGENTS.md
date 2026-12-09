# QoriForge — Project Instructions

## Project Overview

QoriForge is a modern web development brand focused on building digital experiences, websites, and software solutions.

The website should communicate:
- Professionalism and technical expertise.
- Modern design and creativity.
- Innovation with a subtle Andean identity.
- Trust, quality, and attention to detail.

The visual direction combines Andean geometry, forging concepts, and modern technology.

## Tech Stack

- **Framework:** Astro
- **Styling:** Tailwind CSS
- **Animations:** GSAP
- **Language:** TypeScript where appropriate.

Use Astro components as the primary building blocks. Avoid introducing additional frameworks or unnecessary dependencies.

## Project Structure

Follow this project structure whenever possible:

```text
qoriforge/
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   ├── sections/
│   │   └── ui/
│   │
│   ├── layouts/
│   ├── pages/
│   ├── scripts/
│   └── styles/
│       └── global.css
│
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── AGENTS.md
```

### Structure Guidelines

- `public/`: Static files served directly without processing.
- `src/assets/`: Images and assets that should be processed by Astro.
- `src/components/layout/`: Shared layout components such as Header and Footer.
- `src/components/sections/`: Main website sections.
- `src/components/ui/`: Reusable interface components.
- `src/layouts/`: Page layouts and shared HTML structure.
- `src/pages/`: Website routes and pages.
- `src/scripts/`: Client-side JavaScript and animation logic.
- `src/styles/`: Global styles and shared design foundations.

Keep components modular and organized. Do not create unnecessary directories or files for simple functionality.

Respect the existing project structure and configuration if already established. Do not reorganize the project without a clear reason.

## Visual Identity

Use the following color palette as the foundation:

| Element | Color |
|---|---|
| Primary background | `#111214` |
| Secondary background | `#191A1D` |
| Primary text | `#F5F3EF` |
| Secondary text | `#A3A3A3` |
| Accent / Gold | `#B8944E` |
| Subtle borders | `rgba(255,255,255,0.10)` |

Brand Assets
Main logo: public/images/brand/logo-qoriforge.png
Light logo (dark backgrounds): public/images/brand/logo-qoriforge-light.png
Always use the existing logo asset when displaying the QoriForge brand.
Do not recreate, replace, or modify the original logo.
Preserve its original proportions and aspect ratio.
Use appropriate sizing depending on the context (navbar, footer, etc.).

### Design Guidelines

- Dark, sophisticated, and minimal aesthetic.
- Use gold sparingly for accents and important details.
- Incorporate subtle geometric elements inspired by Andean design.
- Balance visual creativity with readability and usability.
- Avoid excessive gradients, glow effects, and decorative elements.
- Maintain consistent spacing, typography, and visual hierarchy.
- Avoid unnecessary RGB effects or overly flashy animations.

## Development Guidelines

- Prioritize clean, maintainable, and reusable code.
- Follow Astro conventions and project structure.
- Use Astro components for reusable UI sections.
- Use Tailwind CSS for styling.
- Use GSAP for animations that require precise timelines, sequencing, or interactions.
- Avoid unnecessary JavaScript and dependencies.
- Keep components modular and responsibilities clearly separated.
- Ensure all sections work correctly on desktop, tablet, and mobile.
- Follow accessibility best practices.
- Optimize images, fonts, and animations for performance.
- Respect the existing project configuration and dependencies.
- Do not introduce libraries when the existing stack can solve the problem.

## GSAP Guidelines

- Use GSAP timelines when coordinating multiple animations.
- Prefer transform and opacity animations for performance.
- Avoid unnecessary continuous animations.
- Ensure animations behave correctly on mobile devices.
- Respect `prefers-reduced-motion`.
- Clean up GSAP animations and ScrollTriggers when components are removed or reinitialized.
- Avoid conflicts between GSAP and CSS transitions.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

For GSAP, consult:
https://gsap.com/docs/v3/

Always check installed package versions and their corresponding documentation before implementing solutions. Do not assume APIs from older versions.

## Development

When starting the dev server, use background mode:

```bash
astro dev --background
```

Manage the background server with:

```bash
astro dev stop
astro dev status
astro dev logs
```

## Git Guidelines

- Never create commits automatically.
- Never push changes automatically.
- Never publish, deploy, or release changes without explicit authorization.
- Only execute Git commit or push commands when explicitly requested by the user.
- Do not amend, reset, rebase, or rewrite Git history without explicit authorization.
- Do not discard or overwrite existing user changes.
- Keep changes focused and avoid unrelated modifications.
- Before modifying existing files, inspect their current state.

## Working Process

Before implementing any task:

1. Inspect the existing project structure.
2. Read `package.json` and identify installed dependencies and versions.
3. Understand the current configuration before modifying it.
4. Consult the relevant official documentation when necessary.
5. Plan significant architectural changes before implementing them.

After implementation:

1. Check for errors and warnings.
2. Verify responsive behavior.
3. Verify animations and interactions.
4. Run the appropriate build command.
5. Fix any issues introduced by the changes.

**Important:** Prioritize quality over speed. Avoid unnecessary dependencies, architectural complexity, and modifications unrelated to the requested task.