# 👁️ The Observer Effect

**The Observer Effect** is a novel first-person puzzle game that explores the literal interpretation of quantum observation. In this world, reality is only stable when it is being watched. When you look away, the laws of physics dissolve into a state of **Flux**.

![Game Concept](https://img.shields.io/badge/Engine-Three.js-blue?style=for-the-badge)
![UI](https://img.shields.io/badge/UI-Glassmorphism-purple?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Feature--Complete-green?style=for-the-badge)

## 🌌 The Core Mechanic

Objects in the environment behave differently depending on your **Observation State**:
- **Stabilized**: When an object is within your field of view, it freezes in time and space, becoming a solid platform or barrier.
- **Flux**: When you look away, objects enter a state of flux—moving, rotating, or shifting between dimensions.

## 🚀 Advanced Quantum Features

### 🔋 Focus Stamina
Your ability to stabilize reality is limited. A glassmorphic HUD tracks your **Focus**.
- **Drain**: Focus drains while you are stabilizing objects.
- **Recovery**: Look at the void or **Blink** to recover Focus.
- **Forced Blink**: If Focus hits zero, you will blink involuntarily, causing all objects to shift state.

### 🔗 Quantum Entanglement
Pairs of "entangled" objects share an observation state. Stabilization of one instantly stabilizes its partner, regardless of distance or line-of-sight.

### ⚛️ Superposition Collapse
Certain objects exist in multiple potential positions simultaneously. They flicker between these states while unobserved and "collapse" into a single, random position the moment they are seen.

## 🎮 Controls

| Action | Control |
| :--- | :--- |
| **Move** | `W` `A` `S` `D` |
| **Look** | `Mouse` |
| **Blink** | `Space` |
| **Start / Lock** | `Click` |

## 🛠️ Setup & Installation

This project is built with **Vite** and **Three.js**.

1. **Clone the repository** (or navigate to the folder).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Open in browser**: Navigate to the local URL provided by Vite (usually `http://localhost:5173`).

---

*“If a tree falls in a forest and no one is around to hear it, does it make a sound? In this game, the tree might not even be a tree until you look at it.”*
