# Installation Guide

This guide covers installing and validating the CreatorOS repository locally, and connecting its canonical skills to your preferred AI agent host.

## Prerequisites

| Requirement | Version / Notes | Needed For |
|---|---|---|
| **Operating System** | macOS, Linux, or Windows (WSL recommended for symlink scripts) | Local repository and agent use |
| **Node.js** | `>= 20.0.0` (specified in [`package.json`](../package.json)) | Running validation scripts (`scripts/check-skills.mjs`) |
| **npm** | Bundled with Node.js | Running `npm test` and `npm run skills:check` |
| **Git** | Any modern version | Cloning, branching, contributing |
| **Python** | *Not required* | Only if you later add a Python-based external provider |

No external npm packages are required in the current scaffold. You do **not** need API keys or OAuth credentials to validate or read the repository.

## 1. Obtain the Repository

This local workspace does not yet have a configured Git remote (`origin`). Replace `<repository-url>` with your fork or the published repository URL once hosted:

```bash
git clone <repository-url>
cd creatoros
```

If you already have the folder locally, simply navigate into it:

```bash
cd /path/to/creatoros
```

## 2. Dependencies

Inspecting [`package.json`](../package.json), CreatorOS currently has **zero runtime or dev dependencies**. Running `npm install` is harmless if a lockfile is added later, but is not required right now.

## 3. Run Local Validation

Run the canonical skill check:

```bash
npm run skills:check
```

Or run the test alias:

```bash
npm test
```

Both execute:

```bash
node scripts/check-skills.mjs
```

If your environment has a broken `npm` shim, you can always invoke Node directly:

```bash
node scripts/check-skills.mjs
```

**What this validates:**
- Every subdirectory inside `.agents/skills/` contains a `SKILL.md` file.
- Each `SKILL.md` starts with closed YAML frontmatter (`---`).
- Frontmatter contains valid `name` and `description` fields.

**What this does not validate:**
- Live YouTube API calls, OAuth flows, or external search providers.
- Audio, image, or video rendering.
- End-to-end compatibility inside every AI agent host version.

## 4. Connect an AI Agent

Canonical skill source:

```text
.agents/skills/
```

Do **not** maintain manually edited duplicate copies of skills for different agents.

| Agent Host | Skill Discovery Directory | Setup Guide | Status |
|---|---|---|---|
| **OpenAI Codex** | `.agents/skills/` | [docs/agents/codex.md](agents/codex.md) | Documented; test on your host version |
| **Google Antigravity** | `.agents/skills/` | [docs/agents/antigravity.md](agents/antigravity.md) | Documented; test on your host version |
| **Claude Code** | `.claude/skills/` | [docs/agents/claude-code.md](agents/claude-code.md) | Documented; symlink or link helper |

## 5. Compatibility Smoke Test

After connecting an agent host, verify discovery without claiming full certification:

1. Open the CreatorOS repository root in your agent.
2. Ask the agent to list available repository skills.
3. Confirm all five skills appear:
   - `youtube-trend-research`
   - `youtube-competitor-analysis`
   - `youtube-script-storyboard`
   - `youtube-shorts-production`
   - `youtube-seo-audit`
4. Invoke `youtube-trend-research` with the prompt in [`evals/cases/trend-research-smoke.md`](../evals/cases/trend-research-smoke.md).
5. Verify the agent separates observed facts from hypotheses and admits when live search/API tools are unavailable.
6. Record the agent name, version, OS, date, and result in your notes or PR description.

## Troubleshooting

- **`node: command not found` or Node < 20:** Install Node.js 20 LTS or newer from nodejs.org or via `nvm` / Homebrew (`brew install node@22`).
- **Windows symlink permissions:** Creating symlinks on Windows may require Developer Mode or running the terminal as Administrator. Alternatively, use WSL or a manifest-tracked copy workflow.
- **Broken `npm` path error:** If `npm` fails with a missing module inside a third-party CLI wrapper, run `node scripts/check-skills.mjs` directly and check `which -a npm`.

## Environment Variables

See [`.env.example`](../.env.example). No credentials are required for the current skills-only scaffold. Never commit real `.env` files, API keys, or OAuth tokens.
