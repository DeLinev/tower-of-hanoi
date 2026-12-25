---
sidebar_position: 1
---

# Introduction

**Tower of Hanoi** is a browser-based implementation of the classic Tower of Hanoi puzzle, built with **React**, **TypeScript**, **Zustand**, and **Vite**.

The player moves disks between three pegs following the rule: a larger disk cannot be placed on top of a smaller one. The goal is to move the entire stack from the first peg to the last one.

## Features

- **Custom difficulty** - choose the number of disks (3–10)
- **Timer** - optional countdown timer with configurable time limit
- **Scoreboard** - player statistics persisted in `localStorage`
- **Results screen** - post-game summary with achievements
- **3D board** with mouse and keyboard controls, sound effects and light or dark themes

![Game in progress](/img/game.png)

## Getting Started

### Prerequisites

- **Node.js** 24
- **npm** package manager

### Installation

```bash
git clone https://github.com/DeLinev/HanoiTower.git
cd HanoiTower
npm ci
```

### Running in Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Building for Production

```bash
npm run build
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |
| `npm run typecheck` | Check TypeScript |
| `npm run test:stories` | Run stories after `npx playwright install --only-shell chromium` |

## License

This project is licensed under the **MIT License**. See the [LICENSE](https://github.com/DeLinev/HanoiTower/blob/main/LICENSE) file for details.

A full dependency license report is available in `LICENSE_REPORT.md`.

## Privacy Policy

See the [privacy policy](https://github.com/DeLinev/HanoiTower/blob/main/PRIVACY_POLICY.md) for details about browser storage.

## Author

**Denys Linevych**
