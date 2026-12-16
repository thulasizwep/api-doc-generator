import {
  ApiSpecConfig,
  ApiEndpoint,
  ApiParam,
  ExportFormat,
} from "@/types/api-doc";

/* ---------- helpers ---------- */

function normalizePath(path: string): string {
  if (!path) return "/";
  return path.startsWith("/") ? path : `/${path}`;
}

function escapeYamlString(value: string): string {
  // Wrap in quotes if it contains YAML-special characters or is empty
  if (value === "") return '""';
  if (/[:#\-{}\[\],&*?|>!%@`"'\n]/.test(value) || /^\s|\s$/.test(value)) {
    return JSON.stringify(value);
  }
  return value;
}

function paramToOpenApi(p: ApiParam) {
  const base: Record<string, unknown> = {
    name: p.name,
    in: p.location,
    required: p.required,
    description: p.description || undefined,
    schema: { type: p.type || "string" },
  };
  if (p.example) base.example = p.example;
  return base;
}

function buildOpenApiObject(config: ApiSpecConfig) {
  const paths: Record<string, Record<string, unknown>> = {};

  for (const ep of config.endpoints) {
    const path = normalizePath(ep.path);
    if (!paths[path]) paths[path] = {};

    const parameters = ep.params
      .filter((p) => p.location !== "body" && p.name)
      .map(paramToOpenApi);

    const bodyParams = ep.params.filter((p) => p.location === "body" && p.name);

    const responses: Record<string, unknown> = {};
    if (ep.responses.length > 0) {
      for (const r of ep.responses) {
        let example: unknown = undefined;
        if (r.example) {
          try {
            example = JSON.parse(r.example);
          } catch {
            example = r.example;
          }
        }
        responses[r.statusCode] = {
          description: r.description || "Response",
          ...(example !== undefined
            ? { content: { "application/json": { example } } }
            : {}),
        };
      }
    } else {
      responses["200"] = { description: "OK" };
    }

    const operation: Record<string, unknown> = {
      summary: ep.summary || undefined,
      description: ep.description || undefined,
      parameters: parameters.length ? parameters : undefined,
      responses,
    };

    if (bodyParams.length) {
      const properties: Record<string, unknown> = {};
      const required: string[] = [];
      for (const p of bodyParams) {
        properties[p.name] = {
          type: p.type || "string",
          description: p.description || undefined,
          ...(p.example
            ? {
                example: (() => {
                  try {
                    return JSON.parse(p.example);
                  } catch {
                    return p.example;
                  }
                })(),
              }
            : {}),
        };
        if (p.required) required.push(p.name);
      }
      operation.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties,
              ...(required.length ? { required } : {}),
            },
          },
        },
      };
    }

    paths[path][ep.method.toLowerCase()] = operation;
  }

  const components: Record<string, unknown> = {};
  if (config.auth.type !== "none") {
    const schemeName = config.auth.schemeName || "auth";
    if (config.auth.type === "bearer") {
      components.securitySchemes = {
        [schemeName]: {
          type: "http",
          scheme: "bearer",
        },
      };
    } else if (config.auth.type === "basic") {
      components.securitySchemes = {
        [schemeName]: {
          type: "http",
          scheme: "basic",
        },
      };
    } else if (config.auth.type === "apiKey") {
      components.securitySchemes = {
        [schemeName]: {
          type: "apiKey",
          in: "header",
          name: config.auth.headerName || "X-API-Key",
        },
      };
    } else if (config.auth.type === "oauth2") {
      components.securitySchemes = {
        [schemeName]: {
          type: "oauth2",
          flows: {
            clientCredentials: {
              tokenUrl: config.auth.tokenUrl || "https://example.com/token",
              scopes: {},
            },
          },
        },
      };
    }
  }

  return {
    openapi: "3.0.3",
    info: {
      title: config.title || "Untitled API",
      version: config.version || "1.0.0",
      description: config.description || undefined,
    },
    servers: config.baseUrl ? [{ url: config.baseUrl }] : undefined,
    tags: config.tags.length ? config.tags.map((t) => ({ name: t })) : undefined,
    paths,
    ...(Object.keys(components).length
      ? {
          components,
          security:
            config.auth.type !== "none"
              ? [{ [config.auth.schemeName || "auth"]: [] }]
              : undefined,
        }
      : {}),
  };
}

/* ---------- minimal YAML serializer (no dependency) ---------- */

function toYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null || value === undefined) return "null";

  if (typeof value === "string") return escapeYamlString(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item !== null && typeof item === "object" && !Array.isArray(item)) {
          const inner = toYaml(item, indent + 1);
          return `${pad}- ${inner.trimStart()}`;
        }
        return `${pad}- ${toYaml(item, indent + 1)}`;
      })
      .join("\n");
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, v]) => v !== undefined
    );
    if (entries.length === 0) return "{}";
    return entries
      .map(([k, v]) => {
        if (v !== null && typeof v === "object") {
          if (Array.isArray(v) && v.length === 0) return `${pad}${k}: []`;
          if (!Array.isArray(v) && Object.keys(v).length === 0) return `${pad}${k}: {}`;
          return `${pad}${k}:\n${toYaml(v, indent + 1)}`;
        }
        return `${pad}${k}: ${toYaml(v, indent + 1)}`;
      })
      .join("\n");
  }

  return String(value);
}

/* ---------- Markdown ---------- */

function buildMarkdown(config: ApiSpecConfig): string {
  const lines: string[] = [];
  lines.push(`# ${config.title || "Untitled API"}`);
  lines.push("");
  lines.push(`**Version:** ${config.version || "1.0.0"}`);
  if (config.baseUrl) lines.push(`**Base URL:** \`${config.baseUrl}\``);
  lines.push("");
  if (config.description) {
    lines.push(config.description);
    lines.push("");
  }

  if (config.auth.type !== "none") {
    lines.push("## Authentication");
    lines.push("");
    const a = config.auth;
    if (a.type === "bearer")
      lines.push(`Bearer token in the \`${a.headerName || "Authorization"}\` header.`);
    else if (a.type === "basic")
      lines.push(`HTTP Basic auth via the \`${a.headerName || "Authorization"}\` header.`);
    else if (a.type === "apiKey")
      lines.push(`API key passed in the \`${a.headerName || "X-API-Key"}\` header.`);
    else if (a.type === "oauth2")
      lines.push(`OAuth 2.0 (client credentials). Token URL: \`${a.tokenUrl || "N/A"}\``);
    lines.push("");
  }

  lines.push("## Endpoints");
  lines.push("");

  for (const ep of config.endpoints) {
    lines.push(`### \`${ep.method} ${normalizePath(ep.path)}\``);
    lines.push("");
    if (ep.summary) lines.push(`**${ep.summary}**`);
    if (ep.description) lines.push(ep.description);
    lines.push("");

    if (ep.params.length) {
      lines.push("| Name | In | Type | Required | Description |");
      lines.push("|------|----|------|----------|-------------|");
      for (const p of ep.params) {
        lines.push(
          `| \`${p.name}\` | ${p.location} | ${p.type} | ${
            p.required ? "Yes" : "No"
          } | ${p.description || ""} |`
        );
      }
      lines.push("");
    }

    if (ep.responses.length) {
      lines.push("**Responses**");
      lines.push("");
      for (const r of ep.responses) {
        lines.push(`- \`${r.statusCode}\` — ${r.description || "Response"}`);
        if (r.example) {
          lines.push("");
          lines.push("```json");
          lines.push(r.example);
          lines.push("```");
          lines.push("");
        }
      }
    }
  }

  return lines.join("\n");
}

/* ---------- HTML ---------- */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml(config: ApiSpecConfig): string {
  const methodColor: Record<string, string> = {
    GET: "#2563eb",
    POST: "#16a34a",
    PUT: "#d97706",
    PATCH: "#9333ea",
    DELETE: "#dc2626",
  };

  const endpointBlocks = config.endpoints
    .map((ep) => {
      const params = ep.params.length
        ? `<table>
            <thead><tr><th>Name</th><th>In</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
            <tbody>
              ${ep.params
                .map(
                  (p) =>
                    `<tr><td><code>${escapeHtml(p.name)}</code></td><td>${escapeHtml(
                      p.location
                    )}</td><td>${escapeHtml(p.type)}</td><td>${
                      p.required ? "Yes" : "No"
                    }</td><td>${escapeHtml(p.description)}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>`
        : "";

      const responses = ep.responses.length
        ? `<ul>${ep.responses
            .map(
              (r) =>
                `<li><code>${escapeHtml(r.statusCode)}</code> — ${escapeHtml(
                  r.description
                )}${
                  r.example
                    ? `<pre>${escapeHtml(r.example)}</pre>`
                    : ""
                }</li>`
            )
            .join("")}</ul>`
        : "";

      return `<section class="endpoint">
        <h3><span class="method" style="background:${
          methodColor[ep.method] || "#555"
        }">${ep.method}</span> <code>${escapeHtml(normalizePath(ep.path))}</code></h3>
        ${ep.summary ? `<p><strong>${escapeHtml(ep.summary)}</strong></p>` : ""}
        ${ep.description ? `<p>${escapeHtml(ep.description)}</p>` : ""}
        ${params}
        ${responses}
      </section>`;
    })
    .join("\n");

  const authSection =
    config.auth.type !== "none"
      ? `<h2>Authentication</h2><p>Type: <strong>${config.auth.type}</strong>${
          config.auth.headerName
            ? ` — header <code>${escapeHtml(config.auth.headerName)}</code>`
            : ""
        }</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(config.title || "API Docs")}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 900px; margin: 0 auto; padding: 2rem; color: #171717; line-height: 1.6; }
  h1, h2, h3 { line-height: 1.2; }
  code { background: #f3f4f6; padding: 0.1em 0.35em; border-radius: 4px; font-size: 0.9em; }
  pre { background: #f9fafb; border: 1px solid #e5e7eb; padding: 0.75rem; border-radius: 6px; overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; margin: 0.75rem 0; font-size: 0.9rem; }
  th, td { border: 1px solid #e5e7eb; padding: 0.4rem 0.6rem; text-align: left; }
  th { background: #f9fafb; }
  .endpoint { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
  .method { color: white; padding: 0.15em 0.5em; border-radius: 4px; font-size: 0.75em; font-weight: 700; vertical-align: middle; }
  .meta { color: #6b7280; font-size: 0.9rem; }
</style>
</head>
<body>
  <h1>${escapeHtml(config.title || "Untitled API")}</h1>
  <p class="meta">Version ${escapeHtml(config.version || "1.0.0")}${
    config.baseUrl ? ` · Base URL: <code>${escapeHtml(config.baseUrl)}</code>` : ""
  }</p>
  ${config.description ? `<p>${escapeHtml(config.description)}</p>` : ""}
  ${authSection}
  <h2>Endpoints</h2>
  ${endpointBlocks}
</body>
</html>`;
}

/* ---------- public API ---------- */

export function generate(config: ApiSpecConfig, format: ExportFormat): string {
  switch (format) {
    case "openapi-json":
      return JSON.stringify(buildOpenApiObject(config), null, 2);
    case "openapi-yaml":
      return toYaml(buildOpenApiObject(config));
    case "markdown":
      return buildMarkdown(config);
    case "html":
      return buildHtml(config);
  }
}

export const FORMAT_META: Record<
  ExportFormat,
  { label: string; filename: string; mime: string }
> = {
  "openapi-yaml": {
    label: "OpenAPI YAML",
    filename: "openapi.yaml",
    mime: "application/x-yaml",
  },
  "openapi-json": {
    label: "OpenAPI JSON",
    filename: "openapi.json",
    mime: "application/json",
  },
  markdown: { label: "Markdown", filename: "api-docs.md", mime: "text/markdown" },
  html: { label: "HTML", filename: "api-docs.html", mime: "text/html" },
};