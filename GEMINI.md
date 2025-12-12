# GEMINI.md

## Project Overview

SkillBridge is an AI-powered career development and talent-matching platform that helps learners build the exact skills required for real jobs, while giving employers access to candidates with verified, data-backed skill progress.
It acts as a bridge between learning and employment by connecting three core components: occupations → skills → courses → job opportunities.

### How SkillBridge Works

**Career Goal Selection & Specialization**
A user chooses a target occupation (e.g., "Software Developer") and specifies a specialization (e.g., "React Frontend").

**AI-Powered "Skill Genome"**
Instead of relying solely on generic ESCO lists, SkillBridge uses Generative AI (Gemini) to create a "Tech Tree" (Dependency Graph).
This maps the *real-world* dependency structure of knowledge:
*   Fundamentals (e.g., HTML/CSS) →
*   Core Tools (e.g., JavaScript) →
*   Specialized Frameworks (e.g., React, Next.js) →
*   Advanced Concepts (e.g., State Management, Performance Optimization).

**Tech Tree Visualization (DAG)**
Skills are displayed as a Directed Acyclic Graph (DAG) using a layered layout.
*   **Roots:** Fundamental skills on the left.
*   **Branches:** Specialized paths extending to the right.
*   **Nodes:** Interactive elements showing status (Locked, Unlocked, In Progress, Completed).
*   **Edges:** Dependency arrows showing the learning flow.

**Course Recommendations (Lazy Loaded)**
When a user selects a skill node, they can click "Generate Learning Path."
This triggers an AI call to find the best, most relevant courses and tutorials for *that specific skill* within the context of their chosen occupation and specialization.

**Progress Tracking & Gamification**
*   **XP System:** Users earn XP for marking skills as "In Progress" (20 XP) or "Completed" (100 XP).
*   **Visual Feedback:** Completed nodes glow green, In-Progress nodes pulse blue, Locked nodes are grayed out.
*   **Mission Progress:** A global progress bar tracks the overall completion of the generated Tech Tree.

**Data Architecture (Hybrid)**
*   **Generation:** Gemini generates the initial JSON graph structure.
*   **Persistence:** The graph data is cached in local storage (and potentially Supabase) to avoid re-generation.
*   **Compliance:** While the UX is "Reality-First," the system is designed to eventually map these nodes back to ESCO URIs for "European Standard" verification.

### Core Value Proposition

SkillBridge transforms education into employability by connecting:
what people learn (Real World) → what employers need (Job Descriptions) → what standards require (ESCO).

**Main Technologies:**

*   **Framework:** Next.js (App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS (v4.0)
*   **UI Components:** Radix UI (shadcn/ui), Framer Motion (for the graph)
*   **Database:** Supabase (PostgreSQL)
*   **AI:** Google Gemini 2.0 Flash (via Google Generative AI SDK)

**Architecture:**

*   **Frontend:** React components with Framer Motion for complex interactive graphs (`SkillGraph`, `SkillNode`).
*   **Backend:** Next.js API Routes (`/api/gemini`) act as a proxy to the Gemini API to secure keys and sanitize prompts.
*   **Services:**
    *   `src/lib/skill-genome.ts`: Handles the prompt engineering and parsing for the Tech Tree generation.
    *   `src/lib/esco.ts`: (Legacy/Fallback) Handles direct ESCO API interactions.

## Building and Running

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Set up environment variables:**
    Create a `.env` file:
    ```env
    NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="your-public-anon-key"
    GEMINI_API_KEY="your-server-side-gemini-key"
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

## Development Conventions

*   **Coding Style:** TypeScript, Next.js App Router, strict typing.
*   **State Management:**
    *   Local component state for UI interactions.
    *   `localStorage` for persisting user sessions/graphs between reloads.
    *   URL/Props for passing data between the Wizard and the Map.
*   **Graph Visualization:**
    *   Use `framer-motion` for performant, declarative animations.
    *   Avoid `d3` heavy simulations if a simple topological sort suffices (which it does for Tech Trees).
    *   Coordinate systems are `absolute` within a relative container.

## Recent Changes (Tech Tree Migration)

*   **Migrated from "Constellation" to "Tech Tree":** The Skill Atlas now uses a `calculateLayout` function to arrange nodes in logical layers based on dependencies, rather than a spiral.
*   **Skill Genome Service:** Replaced the "Explosion" logic with a "Graph Generation" logic. The AI now returns a list of nodes AND their dependencies.
*   **Interactive Course Panel:** Course fetching is now manual (user-triggered) to save costs and improve UX.
*   **Unified Type System:** consolidated `Skill` / `SkillNode` interfaces to prevent type drift.