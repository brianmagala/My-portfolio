<div align="center">

# Semakula Brian Magala: Portfolio & Ethical Hacking Journey

**Cybersecurity · Ethical Hacking · Hardware & PLC security · Software development**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)
![Status](https://img.shields.io/badge/status-learning%20in%20public-00f0ff)

![Hero](docs/screenshots/hero.png)

</div>

---

## About

I'm **Semakula Brian Magala**, a Computer Science student at Kabale University (Uganda) working toward a career as an
**ethical hacker and penetration tester**. My long-term ambition is **hardware hacking**: PLCs (programmable logic
controllers), IP cameras and embedded devices, researched only on my own equipment and simulators.

This repository is two things at once:

1. **My portfolio site**: skills, projects, labs, certificates, terminal and contact.
2. **My public learning journey**: a week-by-week roadmap from beginner to professional, tracked honestly in the open.

> I have no certifications yet. That is exactly why this journey is public: every lab, write-up and badge will be added
> here as it is earned.

![Journey section](docs/screenshots/journey.png)

## The roadmap

The full plan (phases, weekly schedule, certification ladder, free resources) lives in
[`public/Roadmap_Ethical_Hacking_Semakula_Brian.pdf`](public/Roadmap_Ethical_Hacking_Semakula_Brian.pdf) and is shown on
the site in the **Journey** section.

| Phase | Focus | When |
|---|---|---|
| 1. Foundations | Linux, Bash, networking, Python, JavaScript, TryHackMe Pre Security | Dec 2026 – Mar 2027 |
| 2. First Hacks | Jr Pentester path, Burp/Nmap, HTB Starting Point, first write-ups | Mar – Jul 2027 |
| 3. Web & Bug Bounty | PortSwigger Academy, Hacker101, first authorised bounty reports | Aug 2027 – Nov 2028 |
| 4–5. Advanced | Active Directory, OSCP-level machines, red team, research | Dec 2028 → |
| Specialisation | Hardware & PLC/ICS security (own lab only) | From Year 1.5 |

**Update progress:** edit [`src/data/roadmapData.ts`](src/data/roadmapData.ts), set `done: true` on a step (or change a
phase `status`), commit, and the site updates.

## Features

- Animated cyber-themed UI (Warp text, DotGrid / WebThreads backgrounds, theme switcher, optional sound effects)
- **Journey** section with phase cards, milestone checklist and progress bar
- Skills with an interactive skill-to-project dependency graph
- Projects gallery with interactive simulation demos
- Security **Labs** section for write-ups (category, difficulty, tools, commands). Categories include Scripting &
  Automation and Hardware & ICS for the PLC / hardware track. After pulling this change, deploy `firestore.rules`
  (`firebase deploy --only firestore:rules`) so the new categories can be saved.
- **Certificates** gallery with verification links. The built-in cards are honest "planned / in progress" placeholders;
  add real credentials in the admin console as you earn them
- Kali-style **CLI terminal** widget
- Admin console (Google sign-in, verified email only) to edit site settings, projects, labs and certificates live
- Firestore data with strict, default-deny security rules

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Motion · GSAP · Firebase (Auth + Firestore) · Lucide icons

## Getting started

Requires Node.js 20+ (22 recommended).

```bash
git clone https://github.com/brianmagala/my-portfolio.git
cd my-portfolio
npm install        # or: bun install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Type-check with `tsc --noEmit` |

### Configuration

1. **Firebase**: connection details are in `firebase-applet-config.json`. To use your own project, replace the values
   and deploy the rules in `firestore.rules`. Firebase web API keys are not secrets by design, but restrict the key to
   your domains in the Google Cloud console.
2. **Admin account**: the admin email is set in `src/context/AuthContext.tsx` and in `firestore.rules`. Change both
   together.
3. **Environment**: copy `.env.example` to `.env` if you add server-side features. The current UI does not require any
   environment variable to run.

## Project structure

```
src/
  components/     UI sections (Hero, Skills, Journey, Projects, Labs, Certificates, Terminal, Admin…)
  context/        Auth, site config, projects, labs, certificates, profile picture
  data/           portfolioData.ts (profile + skills) and roadmapData.ts (journey)
  utils/          Audio and helpers
firestore.rules   Default-deny Firestore security rules
security_spec.md  Security design notes
public/           Static files, including the roadmap PDF
docs/screenshots/ README images
```

## Security notes

- Firestore uses a **default-deny** rule with per-collection validation; only the verified admin can write.
- No secrets are committed; `.env*` files are git-ignored (except `.env.example`).
- The `/api/upload-profile` endpoint in `vite.config.ts` exists **only in the local dev server** and is not part of the
  production build.

## Ethics & legal

All hacking practice here is done **only** in legal environments: my own labs, intentionally vulnerable machines
(TryHackMe, Hack The Box, PortSwigger, OverTheWire) and bug-bounty programs **within their written scope**. Hardware and
PLC/ICS research is done on my own devices or simulators, never on live industrial systems or anyone else's equipment.
Unauthorised access is a crime, including under Uganda's Computer Misuse Act, 2011.

## Contact

- Email: brianmagala80@gmail.com
- GitHub: [@brianmagala](https://github.com/brianmagala)

## License

[MIT](LICENSE) © 2026 Semakula Brian Magala. Change it if you prefer different terms.
