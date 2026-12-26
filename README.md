# Abhishek Gaikwad — Developer Portfolio
A modern, cinematic **Next.js 16** developer portfolio showcasing full-stack engineering experience, interactive 3D visuals, and multi-track resume support.


## About Me

**Abhishek Gaikwad** — Full Stack Developer based in **Pune & Navi Mumbai, India**.  
Currently working as a **Software Developer / Python Developer at JSW Infrastructure** (2026 – Present), building enterprise web applications, REST APIs, and operational reporting systems including **PortBird** (Port Operations Management System) and **PPE Management System**.

- **GitHub:** [github.com/AbhishekGaikwad45](https://github.com/AbhishekGaikwad45)
- **LinkedIn:** [linkedin.com/in/abhishek-gaikwad-b6819731b](https://www.linkedin.com/in/abhishek-gaikwad-b6819731b/)
- **Email:** abhishekgaikwad2766@gmail.com

## Key Features

- **3D Rotating Circular Project Gallery** ([ProjectCarousel.tsx](src/components/carousel/ProjectCarousel.tsx)):
  - All projects arranged around a 360° 3D circular ring with perspective depth, 6-round fast intro spin on scroll into view, continuous smooth rotation, 3-second screenshot cycling, hover-to-pause, drag/pan support, and a detailed inspection modal ([ProjectModal.tsx](src/components/carousel/ProjectModal.tsx)).
- **Interactive 3D Developer I-Card** ([DeveloperIdCard.tsx](src/components/ui/DeveloperIdCard.tsx)):
  - Hanging lanyard badge with scroll-linked up-to-down unroll animation, 360° scroll flip, pointer-tilt physics, click-to-flip back credentials, and theme-switch spin.
- **Multi-Track Resume Viewer & PDF Downloads** ([ResumeModal.tsx](src/components/ui/ResumeModal.tsx)):
  - Switch between **Full Stack Python**, **Full Stack Java**, and **MERN Stack** resume tracks with direct PDF preview, download, and print support (`public/static/Python_Resume.pdf`, `public/static/java_resume.pdf`, `public/static/MERN_Stack_Developer.pdf`).
- **Smooth Scrolling & Theme Switcher**:
  - Powered by **Lenis**, **GSAP ScrollTrigger**, and **Motion** (`motion/react`), plus an interactive pull-cord Dark/Light theme toggle ([PullCord.tsx](src/components/ui/PullCord.tsx)) and auto-tour HUD.
- **Fully Responsive**:
  - Tuned across extra-small mobile, tablet, and desktop viewports.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Motion (`motion/react`), GSAP (`ScrollTrigger`), Lenis Smooth Scroll
- **Icons & Contact:** Lucide React, EmailJS (`@emailjs/browser`)

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── carousel/
│   │   ├── ProjectCarousel.tsx   # 3D rotating 360° project ring
│   │   └── ProjectModal.tsx      # Full project details & screenshot viewer
│   ├── layout/                   # SmoothScrollProvider, CinematicHud, MotionProvider
│   ├── sections/                 # Hero, About, Experience, Skills, Projects, Certifications, Education, Contact
│   └── ui/                       # DeveloperIdCard, ResumeModal, PullCord, PortRouteMap, etc.
├── lib/
│   ├── api.ts
│   ├── portfolio.ts              # Portfolio data & asset normalization
│   └── theme.ts
└── types/
    └── portfolio.ts
public/
└── static/
    ├── Python_Resume.pdf
    ├── java_resume.pdf
    ├── MERN_Stack_Developer.pdf
    └── images/                   # Project screenshots & profile assets
```

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Lint & production build:**

   ```bash
   npm run lint
   npm run build
   ```
