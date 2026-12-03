# Lume DevTracker and Agent Instructions

## Bugkb

- Server: 192.168.20.110
- port:8090

## Keeping local main in sync

- Use GitHub as `origin`. Check `origin/main` before updating local `main` or opening a release pull request from `develop`.

## **REPO INSTRUCTIONS**

### **TASKS:**

Work through task items in the **`devtracker-pending.md`** file. If a task is not in its proper category, move it to the correct section. If a task item is incomplete, relies on a temporary workaround rather than best practices, or represents a simple implementation instead of the ideal advanced method, add an inline comment block starting with `> **After Thought:**` or `> **Note!**` detailing alternatives, potential issues, or future design considerations.

### **SKILL HARNESS:**

Refer to the `fluent-ui-v1` skill for all UI/UX tasks. Refer to the `phellams-aa` skill for PowerShell automation, TUI design, and C# compilation tasks. Refer to the `phellams-htpine` skill for HTMX and Alpine.js dashboard development. Refer to the `context-source/` directory for extended project knowledge and architectural lessons learned.

### **VERSIONING:**

Refer to the `fluent-ui-v1` versioning strategy for SemVer tags and releases. **Git Workflow:** The build version can only be incremented by `major`, `minor`, or `patch` levels; otherwise, the validation process will fail.

### **CHANGELOG:**

Keep an active `CHANGELOG.md` file referring to `fluent-ui-v1` standards.

### **CONTEXT DIRECTORY:**

Use the `context-source/` folder to store AI-related PDRs, context files, and lessons learned. Maintain `extended-knowledge-lessons-learned-building-powershell-asciiam.md` as the active log of project insights, which will be compiled into the v1 knowledge base for future runs.

### **DEV ENVIRONMENT AUTOMATION (`devt`):**

Use the integrated `devt` utility module located at [tools/devt](file:///mnt/g/devspace/projects/web/_repo/staticcanvas/asciiam/tools/devt) to compile tasks, sync checkmarks/notes, generate changelogs, diff branches, and automate commit validation.

## **GIT WORKFLOW:**

## **BRANCHES:**

Create a new branch (e.g., `feat/`, `fix/`, etc.) from `develop` or spin up an agent worktree branch under `agent/`. Use descriptive names like `feat/component/icon-improve-hash`.

### **PULL REQUESTS:**

Create a draft GitHub pull request targeting `develop` for feature work. Include the change, implementation strategy, and validation results.

### **LABELS & ASSIGNMENT:**

Assign pull requests and tasks to the user specified in the git configuration. Add appropriate workflow labels and delete the source branch after merging.

### **BRANCH REMINDERS:**

Run `git pull origin develop` before creating a new branch or worktree directory.

### **OUTSTANDING COMMITS:**

If a feature is complete, commit and push outstanding changes.

### **_DIFFICULTY:_**

🔴 - `very-hard` | 🟠 - `moderate` | 🟡 - `easy` | 🟢 - `very-easy`

### **_SCOPE:_**

- 💡 - `Concepts-skip-from-task-list-unless-asked`
- 🌟 - `feature-appears-only-on-primary-tasks`
- 🦀 - `bug-appears-only-on-primary-bug`
- 🪲 - `bug-fixed-appears-only-on-primary-bugfix`
- 🩹 - `fix-only-appears-on-primary-tasks`

### **_COMPLETE:_**

- ⏳ - `pending/not-started`
- 🌀 - `working-on`
- ✔️ - `partially-complete`
- ❓ - `working-but-with-issues`
- ✅ - `complete`

### **_PRIORITY:_**

- 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 - `priority-of-tasks`

> Tasks should follow this convention:
>
> - `[ ] {{DIFFICULTY}} {{SCOPE}} {{COMPLETE}} {{PRIORITY}} **TASK CATEGORY** - Description`
>   - `[ ] {{DIFFICULTY}} {{SCOPE}} {{COMPLETE}} {{PRIORITY}} **_SUB-TASK CATEGORY_** - Description`
>     `> **_NOTE!_** - Note content`

## **Tasklist**

### Logcad compatibility and history

- [x] 🟡 🌟 ✅ 1️⃣ **CONSUMER COMPATIBILITY** - Verify the staged package against Hawk, Lume, and Snailtrail. Preserve the default API, browser globals, storage key, event name, and history entry fields.
  - Verified the staged ESM and UMD bundles with the Hawk and Lume debug adapters and Snailtrail’s console panel in Chromium.
- [x] 🟡 🌟 ✅ 2️⃣ **HISTORY ACCESS** - Add a filtered history reader alongside console replay and document the shared filters.
- [x] 🟡 🌟 ✅ 3️⃣ **HISTORY PERSISTENCE** - Add an opt-out per logger while preserving existing capture defaults and event behavior.
  - Verified console-only output in Chromium and compiled typed ESM and CommonJS consumers against the npm tarball.

> **Note!** Named loggers and severity levels need a separate TypeFlow integration review because they would change how its existing console and history settings route diagnostics.
