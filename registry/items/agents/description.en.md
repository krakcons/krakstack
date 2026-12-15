---
slug: agents
locale: en
title: AGENTS.md
description: Project configuration and coding guidelines for AI agents, covering i18n, service patterns, Effect schemas, HTTP API groups, optimistic atoms, and lint/typecheck commands.
section: configuration
order: 91
---

## Overview

`agents` installs shared guidance in `AGENTS.md` and frontend guidance in `AGENTS.react.md` and `AGENTS.effect-ui.md`. The shared guide covers i18n, architecture, Effect service patterns, schema and API rules, and validation commands. The frontend guides cover renderer-specific patterns and testing: Playwright for React and Play/Scene for Effect UI HTML.

## Usage

Install the guides at the project root so agent tooling can read `AGENTS.md` automatically:

```bash
npx shadcn@latest add https://krakstack.net/r/agents.json
```

After installation, open `AGENTS.md` and adjust the folder structure, patterns, and check commands to match your project.
