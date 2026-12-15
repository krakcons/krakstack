---
slug: embedding-layer
locale: fr
title: "Embeddings"
description: "An Effect layer that configures an OpenAI-compatible embeddings model from EMBEDDINGS_URL, EMBEDDINGS_MODEL, and EMBEDDINGS_DIMENSIONS."
order: 90
section: "services"
updatedAt: "2026-10-08T00:00:00.000Z"
---

# Embeddings

## Installation

```sh
bunx shadcn@latest add @krak-stack/embedding-layer
```

## Utilisation

```ts
import { OpenAiClient, OpenAiEmbeddingModel } from "@effect/ai-openai-compat";
import { Config, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient } from "effect/http";

export const EmbeddingLayer = Layer.unwrap(
  Effect.gen(function* () {
    const apiUrl = yield* Config.String("EMBEDDINGS_URL");
    const embeddingModel = yield* Config.String("EMBEDDINGS_MODEL");
    const embeddingDimensions = yield* Config.Number("EMBEDDINGS_DIMENSIONS");

    const embeddingClientLayer = OpenAiClient.layer({
      apiKey: Redacted.make("embedding"),
      apiUrl,
    });

    return OpenAiEmbeddingModel.layer({
      model: embeddingModel,
      config: {
        dimensions: embeddingDimensions,
        encoding_format: "float",
      },
    }).pipe(
      Layer.provide(embeddingClientLayer),
      Layer.provide(FetchHttpClient.layer),
    );
  }),
);
```

## Description

## Overview

`embedding-layer` provides an OpenAI-compatible embedding model layer configured through Effect `Config`. It reads the embeddings endpoint, model name, and output dimensions from the environment, then wires the OpenAI-compatible client through `FetchHttpClient`.

## Layers



## Environment Variables

- `EMBEDDINGS_URL` - OpenAI-compatible embeddings API URL
- `EMBEDDINGS_MODEL` - Embeddings model name
- `EMBEDDINGS_DIMENSIONS` - Embedding vector dimensions
