# VentureBridge AI

**Your idea deserves its next step.** A student innovation-to-startup platform prototype for discovering mentors, comparing transparent session fees, and planning the next milestone.

## Live demo

After the first successful GitHub Pages deployment, the site will be available at:

<https://vineetkumarsingh07.github.io/Student-Innovation-to-Startup-Development-Platform/>

## What you can explore

- Separate Entrepreneur and Mentor demo workspaces.
- A guided idea form and explainable mentor recommendations.
- Mentor profiles, availability, session/package fees in INR, and a clear cost breakdown.
- A connected request-and-accept flow with a demo session confirmation.
- Idea readiness guidance, a startup roadmap, and a pitch coach.
- A 3D animated idea-to-mentor bridge on capable desktop browsers, with a reduced-motion/mobile fallback.
- A guided judge demo and resettable sample state.

## Run locally

Requirements: Node.js LTS and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173/>.

To create a production build locally:

```bash
npm run build
```

## Demo data and scope

This is a front-end hackathon prototype. Example mentor profiles, ratings, opportunities, fees, and student ideas are sample content. Demo state is stored in the browser's local storage. Login, mentor matching, readiness scoring, and pitch suggestions are simulated in the prototype; there is no production authentication, external AI service, backend database, or real payment processing.

## GitHub Pages deployment

The repository includes a GitHub Actions workflow that builds the Vite app and deploys `dist/` to GitHub Pages when code is pushed to `main`. In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow uses the repository base path `/Student-Innovation-to-Startup-Development-Platform/` for the hosted build.

