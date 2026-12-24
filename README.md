# Sai Charan K — Premium 3D Developer Portfolio

React, Vite, Three.js, React Three Fiber and Framer Motion. Includes the five certificate cover previews, downloadable resume, and original project URLs.

## Development
```sh
npm ci
npm run dev
```

## GitHub Pages
```sh
npm ci
npm run build -- --outDir docs
```

The `docs/` folder is the prebuilt public website; enable GitHub Pages in repository Settings → Pages → Deploy from a branch → select the branch and `/docs`. Commit the regenerated docs folder after changes. Relative Vite asset paths support project subdirectory URLs. No account credentials are included. 

The contact form requires a verified Formspree endpoint configured as `VITE_FORMSPREE_ENDPOINT` before rebuilding. Without it, it does not falsely claim delivery. Project illustrations are labeled as concepts, not screenshots. Certificate assessment sheets are excluded.

## Performance update
The lightweight CSS sculpture appears immediately. Optional WebGL is loaded only on request, with low-detail geometry, capped pixel ratio and a 24 FPS target. Animations pause away from the hero and content stays visible if animation is interrupted.
