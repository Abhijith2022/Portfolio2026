# 3D Portfolio

A dark, Figma-inspired portfolio built with React, Vite, Three.js (react-three-fiber), Framer Motion and Lenis smooth scrolling.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). Build for production with `npm run build`; the output goes to `dist/`.

## Make it yours

1. **Content:** edit `src/data.js`. Your name, role, projects, experience, skills and links all live there. Anything marked SAMPLE is placeholder text.
2. **Resume:** copy your PDF to `public/resume.pdf`. The Download and Open buttons use it.
3. **Project screenshots:** put images in `public/` and set `image: '/your-shot.png'` on a project.
4. **Page title:** change `<title>` in `index.html`.
5. **Colours:** the palette is at the top of `src/index.css` (`--purple`, `--blue` and so on). The 3D accent colours are in `src/components/Scene.jsx`.
6. **Logos:** simplified marks are drawn in `src/components/Logos.jsx`. To use official artwork, drop SVG files in `public/logos/` and swap the matching entry for an `<img>`.

## What is where

| File | What it does |
| --- | --- |
| `src/components/Scene.jsx` | 3D scene: floating frames, core object, orbiting pointers; camera follows scroll |
| `src/components/Cursor.jsx` | Figma-style cursor with a name tag (mouse devices only) |
| `src/components/Projects.jsx` | Work section that scrolls sideways as you scroll down |
| `src/components/Resume.jsx` | Timeline, skills and resume download |
| `src/components/TechStack.jsx` | MERN and Claude cards |
| `src/lib/scrollState.js` | Shared scroll position used by the 3D scene |

## Notes

- Visitors with "reduce motion" turned on get native scrolling and a plain project grid.
- The contact form opens the visitor's email app. To receive messages directly, connect it to a service such as Formspree or your own Express endpoint.
- Deploy the `dist/` folder to Vercel, Netlify or any static host.
