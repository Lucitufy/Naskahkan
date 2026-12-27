<div align="center">

# 🎬 Naskahkan

**From Story to Screen.**

*A centralized film pre-production workspace designed to help filmmakers organize their creative process—from screenplay development to a complete production plan.*

![Status](https://img.shields.io/badge/Status-In%20Development-yellow?style=for-the-badge)
![Phase](https://img.shields.io/badge/Phase-1%20%7C%20Core%20Workspace-blue?style=for-the-badge)
![Platform](https://img.shields.io/badge/Platform-Web%20%2F%20Local--First-purple?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

[About](#about-the-project) • [Planned Features](#planned-features) • [Roadmap](#development-roadmap) • [Design Direction](#design-direction) • [Tech Stack](#technology) • [Scope](#project-scope)

</div>

---

## 📖 About The Project

Film pre-production involves many interconnected activities, including screenplay writing, scene planning, shotlist creation, storyboarding, character management, location scouting, and production scheduling. These workflows are often scattered across multiple applications and separate documents.

**Naskahkan** simplifies this process by providing a centralized, local-first workspace where every element is organized and connected within a single film project. It is built with a strong focus on **usability**, **modular architecture**, and **future extensibility**.

---

## ✨ Planned Features

| Module | Description | Status |
| :--- | :--- | :---: |
| **Dashboard** | Overview of active projects and recent activities. | 🚧 Planned |
| **Project Management** | Create, organize, and manage individual film projects. | 🚧 Planned |
| **Scriptwriting Studio** | Write and format film screenplays seamlessly. | 🚧 Planned |
| **Shotlist Planner** | Plan camera shots, angles, and movements per scene. | 🚧 Planned |
| **Storyboard Studio** | Organize visual references and storyboard panels. | 🚧 Planned |
| **Characters** | Manage character profiles, arcs, and visual references. | 🚧 Planned |
| **Locations** | Organize filming locations, notes, and scout details. | 🚧 Planned |
| **Production Breakdown** | Track props, wardrobe, equipment, and scene requirements. | 🚧 Planned |
| **Production Schedule** | Organize shooting dates, scenes, and daily call sheets. | 🚧 Planned |

> *Note: Features are planned and may evolve during development.*

---

## 🗺️ Development Roadmap

### Phase 1 — Core Workspace
- [ ] Dashboard
- [ ] Project Management
- [ ] Scriptwriting Studio
- [ ] Scene Management
- [ ] Shotlist Planner

### Phase 2 — Visual Planning
- [ ] Storyboard Studio
- [ ] Image Upload and Management
- [ ] Character Management
- [ ] Location Management

### Phase 3 — Production Planning
- [ ] Production Breakdown
- [ ] Production Schedule
- [ ] Production Calendar

### Phase 4 — Export & Enhancement
- [ ] Screenplay Export
- [ ] Shotlist Export
- [ ] Storyboard Export
- [ ] Production Document Export
- [ ] Project Templates

---

## 🎨 Design Direction

Naskahkan follows a **Modern Cinematic Workspace** aesthetic tailored for long creative sessions:

- **Dark-Themed UI:** Reduces eye strain and highlights visual references.
- **Minimalist & Modern Layouts:** Distraction-free interface focused on your story.
- **Clear Information Hierarchy:** Structured data for quick scanning on set or at a desk.
- **Consistent Navigation:** Unified experience across all pre-production modules.
- **Workspace-Oriented UX:** Built for efficiency, keyboard navigation, and modularity.

---

## 🛠️ Technology

The initial version is built around lightweight web technologies and browser-based storage to ensure speed, offline capability, and user data ownership:

- **Frontend:** HTML, CSS, JavaScript
- **Local Storage:** IndexedDB, LocalStorage
- **Version Control:** Git & GitHub

> *The final technology stack may evolve as development progresses.*

---

## 🧭 Development Principles

- **Build Incrementally:** Start with the core workspace and expand methodically.
- **Function Over Decoration:** Prioritize practical filmmaking workflows.
- **Modular Yet Interconnected:** Keep modules independent while sharing project data seamlessly.
- **Reusable UI Components:** Maintain visual and behavioral consistency.
- **Local-First & Privacy:** Prioritize local data storage and full user control.
- **Zero Unnecessary Dependencies:** Avoid paid services and external API lock-in.
- **Maintainable Codebase:** Write clean, extensible code for future growth.

---

## 🎯 Project Scope

The initial release is intended as a **personal film pre-production workspace**.

- **In Scope (Initial Stage):** Local project management, screenplay writing, scene organization, and shotlist planning.
- **Out of Scope (For Now):** Real-time collaboration, cloud synchronization, AI-assisted writing, and cloud storage.

---

## 📌 Project Status

Naskahkan is currently in the **planning and early development stage**. The application is not yet ready for production use. Features, architecture, and interface designs are subject to change as development progresses.

---

## 📄 License

This project is intended to be released under the [MIT License](LICENSE) *(adjust as needed)*.

---

<div align="center">

**Naskahkan**  
*One workspace to plan every frame before the camera rolls.*

</div>


## Menjalankan

Butuh Node.js 22.22.0 atau lebih baru.

    npm ci
    npm run dev      # http://localhost:5173
    npm test
    npm run build
