# GEMINI.md

## Project Overview

SkillBridge is an AI-powered career development and talent-matching platform that helps learners build the exact skills required for real jobs, while giving employers access to candidates with verified, data-backed skill progress.
It acts as a bridge between learning and employment by connecting three core components: occupations → skills → courses → job opportunities.

### How SkillBridge Works

**Career Goal Selection**
A user chooses a target occupation (e.g., Data Analyst, Frontend Developer).

**ESCO Integration**
SkillBridge uses the ESCO API to retrieve the official list of essential and optional skills for that occupation.
This creates a structured, standardized skill map for every career path.

**Skill Atlas (Interactive Roadmap)**
Skills are displayed as interconnected nodes in a visual “Skill Atlas.”
Each node expands when clicked to show:

*   Skill description
*   Progress tracking
*   Relevant course recommendations
*   Actions to mark as “Not Started / In Progress / Completed”

**Course Recommendations**
SkillBridge uses affiliate APIs (Coursera, Udemy, Skillshare, Pluralsight, etc.) to recommend the best courses for each skill.
This creates personalized, monetizable learning paths.

**Progress Tracking & Gamification**
Learners earn progress, badges, and completion levels for each skill.
The Skill Atlas visually updates to show which parts of the roadmap they’ve completed.

**Employer View (Talent Discovery)**
Employers can explore roles and see:

*   Required ESCO skills
*   Candidates progressing toward those skills
*   Skills completed and learning analytics

This allows employers to discover skill-verified talent, not just resume claims.

**Analytics Dashboard**
SkillBridge tracks user choices, trending skills, course clicks, and progression data to understand demand trends and personalize the platform.

### What Makes SkillBridge Unique

*   Uses official ESCO data to align learning with real job requirements.
*   Provides an interactive Skill Atlas that visually maps a career’s skill path.
*   Integrates with major learning platforms via affiliate programs.
*   Uses AI recommendations to help learners choose the right path.
*   Supports both sides of the market:
    *   Learners → structured, guided paths
    *   Employers → verified, ready-to-hire candidates

### Core Value Proposition

SkillBridge transforms education into employability by connecting:
what people learn → what employers need → what skills matter.

**Main Technologies:**

*   **Framework:** Next.js (with App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS (v4.0 with CSS-first configuration)
*   **UI Components:** Radix UI (via shadcn/ui components)
*   **Database:** Supabase (PostgreSQL)
*   **APIs:**
    *   ESCO API (for skills and occupations)
    *   Mock API for course recommendations

**Architecture:**

*   The application uses the Next.js App Router for routing and layout.
*   The frontend is built with React components and styled with Tailwind CSS.
*   UI components are built using shadcn/ui, which is based on Radix UI.
*   API routes are used to handle form submissions and interact with external APIs.
*   The database is accessed through a Supabase client.

## Building and Running

To get the project up and running, follow these steps:

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Set up environment variables:**
    Create a `.env` file in the root of the project by copying `.env.example` and filling in the following variables:
    ```
    NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
    ```
    Replace `"YOUR_SUPABASE_URL"` and `"YOUR_SUPABASE_ANON_KEY"` with your actual Supabase credentials.

3.  **Run the development server:**
    ```bash
    npm run dev
    ```
    **Note:** The `npm run dev` command is assumed to be running in the background. Do not execute this command. All changes made to the codebase will be automatically reflected.
    The application will be available at [http://localhost:3000](http://localhost:3000).

**Other available scripts:**

*   `npm run build`: Builds the application for production.
*   `npm run start`: Starts a production server.
*   `npm run lint`: Lints the code using ESLint.

**PowerShell Security Policy Note:**

If you encounter an error related to script execution being disabled on your system when running `npm` commands, use `npm.cmd` instead. For example, use `npm.cmd run lint` instead of `npm run lint`.

## Development Conventions

*   **Coding Style:** The project uses TypeScript and follows the Next.js ESLint configuration.
*   **Component Structure:** UI components are located in `src/components/ui` and are built using shadcn/ui principles. Tailwind CSS is configured using the `@theme` directive in `src/app/globals.css`.
*   **API Routes:** API routes are located in `src/app/api` and follow the Next.js API route conventions.
*   **Database:** The Supabase client is initialized in `src/lib/supabase.ts` and is used to interact with the database.
*   **Utilities:** Utility functions are located in `src/lib/utils.ts`.
*   **Testing:** There are no testing practices defined in the project yet.
*   **Contribution:** There are no contribution guidelines defined in the project yet.

## Color System

The SkillBridge brand color system is defined in `src/app/globals.css` as CSS custom properties.

### Primary Colors (Core Identity)

| Purpose          | Color Name            | Hex       |
| ---------------- | --------------------- | --------- |
| Primary Brand    | `primary-brand`       | `#3B82F6` |
| Dark Variant     | `primary-dark`        | `#2563EB` |
| Light Variant    | `primary-light`       | `#60A5FA` |
| Ultra-Light BG   | `primary-ultralight`  | `#D0E2FF` |

### Secondary Colors (UI Accents)

| Purpose          | Color Name            | Hex       |
| ---------------- | --------------------- | --------- |
| Accent           | `secondary-accent`    | `#06B6D4` |
| Highlight        | `secondary-highlight` | `#8B5CF6` |
| Action Buttons   | `secondary-action`    | `#4F46E5` |
| Subtle Accent    | `secondary-subtle`    | `#5EEAD4` |

### Semantic Colors (Meaningful Indicators)

| Purpose                   | Color Name                | Hex       |
| ------------------------- | ------------------------- | --------- |
| Success / Completed Skill | `semantic-success`        | `#10B981` |
| Success (Dark)            | `semantic-success-dark`   | `#059669` |
| Warning / In Progress     | `semantic-warning`        | `#F59E0B` |
| Error / Blocked Skill     | `semantic-error`          | `#EF4444` |
| Info / System Notifications | `semantic-info`           | `#3B82F6` |
| Experience / XP Badge     | `semantic-xp`             | `#FACC15` |

### Neutral Colors (Backgrounds, Text, Borders)

| Purpose          | Color Name                 | Hex       |
| ---------------- | -------------------------- | --------- |
| Background       | `neutral-background`       | `#F8FAFC` |
| Surface          | `neutral-surface`          | `#F1F5F9` |
| Light Border     | `neutral-border`           | `#E2E8F0` |
| Text Primary     | `neutral-text-primary`     | `#475569` |
| Text Secondary   | `neutral-text-secondary`   | `#64748B` |
| Dark Mode BG     | `neutral-dark-bg`          | `#0F172A` |

### Gradients

| Name                      | Start Color        | End Color          |
| ------------------------- | ------------------ | ------------------ |
| SkillBridge Brand Gradient| `gradient-brand-start` | `gradient-brand-end` |
| Skill Atlas Glow Gradient | `gradient-skill-atlas-start` | `gradient-skill-atlas-end` |
| Achievement / Badge Gradient| `gradient-achievement-start` | `gradient-achievement-end` |
| AI / Intelligence Gradient| `gradient-ai-start` | `gradient-ai-end` |

### SkillBridge Dark Theme Color System

#### ✅ Primary Colors (Core Identity – 4 colors)
| Purpose          | Color Name            | Dark Theme Hex | Notes                                 |
| ---------------- | --------------------- | -------------- | ------------------------------------- |
| Primary Brand    | SkillBridge Blue      | `#60A5FA`      | Slightly lighter for visibility on dark bg |
| Dark Variant     | Deep SkillBridge Blue | `#2563EB`      | Retains vibrancy for UI accents       |
| Light Variant    | Sky SkillBridge Blue  | `#93C5FD`      | Subtle for backgrounds/hover states   |
| Ultra-Light BG   | Mist Blue             | `#1E293B`      | Used as soft dark panel background    |

#### ✅ Secondary Colors (UI Accents – 4 colors)
| Purpose          | Color Name            | Dark Theme Hex | Notes                                   |
| ---------------- | --------------------- | -------------- | --------------------------------------- |
| Accent           | SkillBridge Cyan      | `#22D3EE`      | Bright cyan for threads, highlights     |
| Highlight        | SkillBridge Purple    | `#A78BFA`      | Glowing highlights for interactive elements |
| Action Buttons   | Vibrant Indigo        | `#6366F1`      | CTA buttons stand out                   |
| Subtle Accent    | Soft Teal             | `#2DD4BF`      | Secondary info, node connections        |

#### ✅ Semantic Colors (Meaningful Indicators – 6 colors)
| Purpose                   | Color Name                | Dark Theme Hex | Notes                             |
| ------------------------- | ------------------------- | -------------- | --------------------------------- |
| Success / Completed Skill | Progress Green            | `#34D399`      | High contrast on dark bg          |
| Success (Dark)            | Deep Green                | `#059669`      | For hover/secondary states        |
| Warning / In Progress     | Progress Amber            | `#FBBF24`      | Visible even in low-light         |
| Error / Blocked Skill     | Skill Red                 | `#F87171`      | Strong but readable               |
| Info / System Notifications | Skill Info Blue           | `#60A5FA`      | Consistent with primary           |
| Experience / XP Badge     | Gold Badge                | `#FCD34D`      | Shiny and noticeable              |

#### ✅ Neutral Colors (Backgrounds, Text, Borders – 6 colors)
| Purpose          | Color Name                 | Dark Theme Hex | Notes                               |
| ---------------- | -------------------------- | -------------- | ----------------------------------- |
| Background       | SkillBridge Dark BG        | `#0F172A`      | Main dark background                |
| Surface / Panels | Slate Surface              | `#1E293B`      | Cards, panels, modal backgrounds    |
| Light Border     | Soft Gray                  | `#334155`      | Subtle borders and dividers         |
| Text Primary     | Slate Text                 | `#E2E8F0`      | Main text, high contrast          |
| Text Secondary   | Muted Slate                | `#94A3B8`      | Subtext, less prominent info        |
| Dark Mode Accent | Deep Navy                  | `#0E1A2B`      | Darker panels or top bars           |

#### ✅ Gradients (Branding & Special Visuals – 4 gradients)
| Purpose          | Gradient Name             | Dark Theme Variant     | Notes                               |
| ---------------- | ------------------------- | ---------------------- | ----------------------------------- |
| Brand Gradient   | SkillBridge Blue Gradient | `#2563EB` → `#60A5FA` | Hero sections, CTA buttons          |
| Skill Atlas Glow | Thread Gradient           | `#22D3EE` → `#2DD4BF` | Nodes, connections, interactive glow |
| Achievement / Badge | XP Gradient             | `#FCD34D` → `#FBBF24` | Badges, completed skills            |
| AI / Intelligence | AI Gradient             | `#A78BFA` → `#6366F1` | Recommendation or AI features       |

#### ✅ Usage Notes for Dark Theme

*   **Backgrounds:** Main background = `#0F172A`, panels = `#1E293B`
*   **Text:** Primary = `#E2E8F0`, Secondary = `#94A3B8`
*   **Nodes:** Use bright primary or semantic colors for nodes to pop
*   **Threads:** Use cyan gradient for visibility against dark background
*   **Buttons / CTA:** Use vibrant indigo or primary blue for clarity
