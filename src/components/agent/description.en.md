---
slug: agent
path: /docs/agent
title: Agent
description: Connect a React assistant widget to a scoped client and a streaming Effect service.
order: 4
locale: en
section: services
type: reference
updatedAt: "2026-12-02"
---

# Agent

The `agent` source installer includes Effect request and event schemas, a streaming service, scoped client atoms, and a controlled React widget. The widget displays streamed Markdown and tool activity and lets users respond to approval requests and reference resources with `@`.

## Connect the service

Create the group with `makeAgentApiGroup(Resource)` and add it to your root API. In the handler, authenticate the request, build the request-scoped toolkit and system prompt, and return `AgentService.stream`. Provide the selected `LanguageModel` and `AgentService.layer` where you assemble the API layers.

Adapt your generated SSE client with `makeAgentAtoms`. Pass the selected scope’s state to the widget and route `onSubmit`, `onInterrupt`, and `onReset` to your app. Supply `context` for the resource the user is viewing and `availableReferences` for resources they can mention. The widget supports English and French plus locale-keyed `messages` overrides.

For a source install, import the widget from `@/components/agent/react` and the atom factory from `@/services/agent/client/atom`. The older widget path `@/services/agent/client/widget` still works. With npm, `@krak-stack/registry/agent/client` still exports both the atoms and widget.
