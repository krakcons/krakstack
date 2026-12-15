---
slug: service-s3
locale: en
title: "S3 Service"
description: "An Effect service wrapping Bun's S3 client for object reads, writes, metadata, presigned URLs, listing, and deletion with typed service errors."
order: 67
section: "services"
updatedAt: "2026-12-14T00:00:00.000Z"
install:
  registryItem: service-s3
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: {"@/services/s3": "@krak-stack/registry/service-s3"}
---

# S3 Service

## Overview

`service-s3` provides an Effect service around Bun's built-in S3 client. It reads S3 configuration from environment variables, exposes a reusable `S3Service.layer`, and maps client failures into `S3ServiceError` values.

## Included Files

- `services/s3/index.ts` - S3 config service, S3 client service, production layer, and test layer helper
- `services/s3/schema.ts` - Typed `S3ServiceError` schema

## Examples



## Available Operations

- `file(path, options?)` - Create a Bun `S3File` reference
- `write(path, data, options?)` - Write object data
- `text(path)`, `json(path)`, `bytes(path)`, `arrayBuffer(path)`, `stream(path)` - Read object data
- `exists(path)`, `stat(path)`, `size(path)` - Read object metadata
- `delete(path)` - Delete an object
- `presign(path, options?)` - Create a presigned object URL
- `list(options?)` - List bucket objects

## Environment Variables

- `S3_ACCESS_KEY_ID` - S3 access key ID
- `S3_SECRET_ACCESS_KEY` - S3 secret access key
- `S3_BUCKET` - S3 bucket name
- `S3_REGION` - Optional S3 region
- `S3_ENDPOINT` - Optional custom S3-compatible endpoint
- `S3_SESSION_TOKEN` - Optional session token

This service uses Bun's `S3Client`, so it is intended for Bun runtimes or compatible S3-compatible deployments.
