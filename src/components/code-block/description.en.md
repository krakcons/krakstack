---
slug: code-block
path: /docs/code-block
title: Code Block
description: Render syntax-highlighted code with a language label and a copy action.
order: 4
locale: en
section: components
type: reference
---

# Code Block

Pass source text as `code` and specify a `language` such as `tsx`. `CodeBlock` highlights synchronously with TanStack Highlight and can render on the server. An unrecognized language falls back to escaped plain text.

The copy action uses the original source text. Its English and French labels follow `KrakstackProvider`. Pass an explicit `locale` or locale-keyed `messages` to override the labels.
