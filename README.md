# API Documentation Generator

A free, browser-based tool that turns a simple API configuration form into
publish-ready documentation in **OpenAPI 3.0 (YAML + JSON)**, **Markdown**, and **HTML**.

No signup, no backend, no database. Everything runs client-side and autosaves to
your browser's `localStorage`.

---

## Features

- **Customizable parameters** — API metadata, auth scheme, endpoints, parameters, responses
- **Live preview** — see generated output before downloading, with format tabs
- **Multiple export formats** — OpenAPI YAML, OpenAPI JSON, Markdown, standalone HTML
- **Template library** — presets for REST CRUD APIs, GraphQL-style APIs, Webhook receivers
- **Batch generation** — produce N numbered variations of the current config in one click
- **Quality validation** — real-time error / warning / suggestion checks with a 0–100 score
- **Autosave** — config persists in `localStorage`; refresh-safe

---

## Quick start (local)

```bash
git clone https://github.com/thulasizwep/api-doc-generator.git
cd api-doc-generator
npm install
npm run dev