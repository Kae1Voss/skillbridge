# Skill Atlas 2.0 – Technical Specification & Architecture
**Date:** February 8, 2026  
**Status:** Approved for Implementation  
**Context:** Redesign of the "Skill Atlas" component to be database-driven, scalable, and highly personalized.

---

## 1. Core Philosophy: The "Interactive Tech Tree"
The Skill Atlas moves away from a "Galaxy/Spiral" visualization to a **Layered Directed Acyclic Graph (DAG)**. This mimics video game skill trees (e.g., Civilization, WoW) to provide immediate intuitive understanding of progression.

*   **Visual Flow:** Left-to-Right (Time/Difficulty).
*   **Structure:**
    *   **Layer 0:** Roots/Foundations.
    *   **Layer N:** Mastery/Job Titles.
*   **Node Representation:** "Skill Cards" (Rectangles/Hexagons) containing metadata, not just simple dots.

---

## 2. Architecture: The "Master Graph" Model

We are moving from "Separate Graphs for each Role" to a **Single Universal Database** (The Master Graph).

### The Concept
*   **The Master Graph (Hidden):** A massive, invisible database of all known skills (Nodes) and their intrinsic, factual prerequisites (Edges).
    *   *Fact:* `React` requires `JavaScript`. This is true regardless of the user's goal.
*   **The Domain Graph (Projected View):** A filtered subset of the Master Graph relevant to a specific role.
    *   *Example:* A "Frontend Developer" view queries the Master Graph for the `Target: React` node and traces dependencies backwards. It ignores irrelevant nodes like `Docker` or `C#`.
*   **The User Graph (Personalized State):** The specific path a user takes through the Domain Graph, tracking their status (Locked, Unlocked, Completed).

**Key Benefit:** **Transferable Skills.**
If a user learns `Git` in a "Frontend" path, the `skill-git-001` node is marked complete in the database. If they later switch to "Backend," the `Git` node remains complete. They are not treated as a beginner twice.

---

## 3. Data Schema (Supabase/PostgreSQL)

The system relies on three core tables to enforce separation of concerns.

### 3.1. `skills` (The Atoms)
Independent units of capability. They know nothing about their position in a graph.

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Unique Identifier. |
| `slug` | String | Human-readable ID (e.g., `js-dom-manipulation`). |
| `title` | String | Display name. |
| `atomicity` | Enum | `atomic` (single concept) vs `composite` (milestone/title). |
| `demo_type` | Enum | How is this verified? (`quiz`, `coding_challenge`, `project`). |
| `resources` | JSON | Curated list of best learning resources (MDN, YouTube). |

### 3.2. `skill_relationships` (The Edges / Master Graph)
This table **IS** the Master Graph. It stores the immutable truths of dependency.

| Field | Type | Description |
| :--- | :--- | :--- |
| `parent_id` | FK | The Prerequisite Skill (e.g., `js-syntax`). |
| `child_id` | FK | The Unlockable Skill (e.g., `js-dom-manipulation`). |
| `type` | Enum | `hard_req` (Impossible without) vs `recommended`. |
| `logic_type` | Enum | `AND` (Must have all), `OR` (Alternative paths), `XOR`. |
| `rationale` | Text | **Critical:** Explains *why* this dependency exists (e.g., "You need JS syntax to select elements"). |

### 3.3. `occupations` (The Goals)
Defines the "Lens" through which we view the Master Graph.

| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | String | Job Title (e.g., "Frontend Developer"). |
| `target_skills` | Array | List of **Leaf Nodes** (IDs) required to "Complete" this role. |

---

## 4. Content Strategy: Granularity & Sourcing

### 4.1. "Atomic" vs. "Broad" Skills
To allow reuse between domains, we break broad topics into **Atomic Capabilities**.

*   **Bad:** One giant `JavaScript` node. (Frontend and Backend devs need different parts).
*   **Good:** Small, reusable nodes:
    1.  `JS Syntax` (Shared)
    2.  `JS Async` (Shared)
    3.  `JS DOM Manipulation` (Frontend Only)
    4.  `JS File System` (Backend Only)

**Result:** A Backend developer graph connects `JS Syntax` -> `Node.js`, skipping `JS DOM` entirely.

### 4.2. Sourcing & Verification (The "Intersection of Authority")
We do not guess dependencies. A dependency is valid only if multiple authoritative sources agree.

*   **Source A:** **ESCO** (European Skills, Competences, Qualifications and Occupations).
*   **Source B:** **Curriculum Consensus** (Aggregated order of top 50 courses via AI).
*   **Verification:** "The Employability Test." Can we write a quiz question or coding challenge for it?
    *   *No:* "Reading a book" (Activity, not skill).
    *   *Yes:* "Parse JSON" (Verifiable capability).

### 4.3. Example Trace: "The React Button"
**Goal:** Create a clickable button.
1.  **Node:** `HTML Tags` (Know what `<button>` is).
2.  **Node:** `JSX Syntax` (Know why HTML is in JS).
    *   *Dependency:* `HTML Tags` -> `JSX Syntax`.
3.  **Node:** `JS Functions` (Know `() => {}`).
4.  **Node:** `React Events` (Know `onClick`).
    *   *Dependency:* `JS Functions` -> `React Events`.

---

## 5. Personalization Engine: "The GPS Approach"

The User Graph is dynamic. It uses a **Weighted Pathfinding Algorithm** (like Dijkstra) to recommend the best route.

### 5.1. The Algorithm
1.  **Input:** User's known skills (from Onboarding), Goal, Learning Style (Fast vs. Deep).
2.  **Weighting:**
    *   **Beginner:** Weight "Academic" paths (Fundamental steps) higher.
    *   **Expert:** Weight "Delta" paths (Skip basics, show only differences) higher.
3.  **Output:**
    *   **Blue Path:** Recommended "Golden Route."
    *   **Grey Path:** Valid but less optimal alternatives (can still be clicked).

### 5.2. Example: Python User learning JS
*   **Standard Path:** Learn "Variables" -> "Loops" -> "Functions".
*   **Python User Path:** System sees `User.skills.includes('Python')`.
    *   It **weights down** the basic logic nodes (Cost: High / Value: Low).
    *   It **weights up** "JS Syntax for Pythonistas" (Cost: Low / Value: High).
    *   **Result:** The graph suggests a fast-track route skipping generic CS concepts.

---

## 6. Implementation Roadmap

### Phase 1: Foundation (Database)
1.  Create Supabase migrations for `skills`, `skill_relationships`, `occupations`, `user_skill_progress`.
2.  Seed the DB with the **"Golden Set"**: A manually verified, high-quality map of the **Modern React Frontend** domain (~50-100 atomic nodes).

### Phase 2: Logic (The Graph Engine)
1.  Implement the API to fetch a "Projected Graph" based on an Occupation ID.
2.  Implement the topological sort and layout algorithm (using `dagre` or `elkjs`) on the client side.

### Phase 3: UI (The Interactive Map)
1.  Build the `SkillCard` component (with states: Locked, Available, Mastered).
2.  Build the `SkillCanvas` using React Flow or Framer Motion to render the layered DAG.
3.  Implement the "GPS" highlighting logic.

---

**End of Specification**
