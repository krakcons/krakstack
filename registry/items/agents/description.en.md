## Overview

`agents` installs shared guidance in `AGENTS.md` and frontend guidance in `AGENTS.react.md` and `AGENTS.effect-ui.md`. The shared guide covers i18n, architecture, Effect service patterns, schema and API rules, and validation commands. The frontend guides cover renderer-specific patterns and testing: Playwright for React and Play/Scene for Effect UI HTML.

## Usage

Install the guides at the project root so agent tooling can read `AGENTS.md` automatically:

```bash
npx shadcn@latest add https://krakstack.net/r/agents.json
```

After installation, open `AGENTS.md` and adjust the folder structure, patterns, and check commands to match your project.
