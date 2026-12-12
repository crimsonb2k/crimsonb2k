# Nexus Holo-Deck — Setup & Customization Guide

This repository powers a **hybrid 3D GitHub Profile**: animated 3D visuals inside `README.md` paired with an interactive Three.js Hologram Command Deck hosted on GitHub Pages.

## 1. Personalize Everything in One File

Edit [`profile.config.json`](./profile.config.json) to update:
- **Identity**: `name`, `handle`, `codename`, `title`, `location`, `status`, `liveDeckUrl`
- **Telemetry**: `yearsActive`, `systemsShipped`, `commitsThisYear`
- **Holographic Skill Rings (`domains`)**: categories, ring radii/tilts, skills, proficiency percentages, and notes
- **Featured Projects (`projects`)**: descriptions, stack tags, metrics, and repo/demo URLs
- **README Links**: Update the URLs in [`README.md`](./README.md) to match your GitHub username and Pages URL (`https://<username>.github.io/<username>/`).

## 2. Regenerate Animated Holographic SVGs

Zero extra dependencies are required to regenerate all README SVGs from `profile.config.json`:

```bash
npm run generate:svgs
```

GitHub Actions (`.github/workflows/update-readme-svgs.yml`) also runs this automatically whenever `profile.config.json` is updated on `main` (and daily at 00:30 UTC).

## 3. Run & Build the Interactive 3D Command Deck (`/site`)

```bash
cd site
npm install
npm run dev      # Local interactive preview
npm run build    # Production build into site/dist
```

## 4. Re-capture the 3D Hero GIF (`assets/hero-hologram.gif`)

Whenever you change your name, theme colors, or 3D scene and want an updated WebGL hero loop:

```bash
npm install      # Installs playwright-core, pngjs, gifenc at repo root
npm run site:build
npm run capture:hero
```

## 5. Deploy to GitHub Profile & GitHub Pages

1. Create a public GitHub repository named `<your-github-username>/<your-github-username>`.
2. Push this project to the `main` branch.
3. In **Repository Settings → Pages → Source**, select **GitHub Actions**.
4. `.github/workflows/deploy-pages.yml` will build `/site` and publish your live 3D Command Deck at `https://<your-github-username>.github.io/<your-github-username>/`.
