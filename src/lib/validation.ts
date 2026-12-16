import { ApiSpecConfig } from "@/types/api-doc";

export interface ValidationIssue {
  level: "error" | "warning" | "info";
  message: string;
  field?: string;
}

export interface ValidationResult {
  score: number; // 0-100
  issues: ValidationIssue[];
}

export function validateConfig(config: ApiSpecConfig): ValidationResult {
  const issues: ValidationIssue[] = [];
  const add = (
    level: ValidationIssue["level"],
    message: string,
    field?: string
  ) => issues.push({ level, message, field });

  /* ---- Metadata ---- */
  if (!config.title.trim()) add("error", "API title is required.", "title");
  if (!config.version.trim()) add("error", "API version is required.", "version");
  if (!config.baseUrl.trim()) {
    add("warning", "Base URL is missing — OpenAPI servers array will be empty.", "baseUrl");
  } else if (!/^https?:\/\//i.test(config.baseUrl.trim())) {
    add("warning", "Base URL should start with http:// or https://.", "baseUrl");
  }
  if (!config.description.trim()) {
    add("info", "No description — consider adding one for better docs.", "description");
  }

  /* ---- Auth ---- */
  if (config.auth.type !== "none") {
    if (!config.auth.headerName.trim()) {
      add("warning", "Auth header name is empty.", "auth.headerName");
    }
    if (config.auth.type === "oauth2" && !config.auth.tokenUrl.trim()) {
      add("error", "OAuth 2.0 requires a token URL.", "auth.tokenUrl");
    }
  }

  /* ---- Endpoints ---- */
  if (config.endpoints.length === 0) {
    add("error", "At least one endpoint is required.", "endpoints");
  }

  const seenPaths = new Map<string, Set<string>>();

  config.endpoints.forEach((ep, i) => {
    const label = `Endpoint ${i + 1} (${ep.method} ${ep.path || "?"})`;

    if (!ep.path.trim()) {
      add("error", `${label}: path is empty.`, `endpoints[${i}].path`);
    } else {
      const norm = ep.path.startsWith("/") ? ep.path : `/${ep.path}`;
      if (!seenPaths.has(norm)) seenPaths.set(norm, new Set());
      const methods = seenPaths.get(norm)!;
      if (methods.has(ep.method)) {
        add(
          "error",
          `${label}: duplicate ${ep.method} on the same path.`,
          `endpoints[${i}]`
        );
      }
      methods.add(ep.method);

      // path params declared?
      const pathParams = [...norm.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      for (const pp of pathParams) {
        const declared = ep.params.some(
          (p) => p.location === "path" && p.name === pp
        );
        if (!declared) {
          add(
            "error",
            `${label}: path parameter "{${pp}}" is in the URL but not declared.`,
            `endpoints[${i}].params`
          );
        }
      }
    }

    if (!ep.summary.trim()) {
      add("info", `${label}: no summary.`, `endpoints[${i}].summary`);
    }

    if (ep.params.length === 0 && ep.method !== "GET" && ep.method !== "DELETE") {
      add(
        "warning",
        `${label}: ${ep.method} endpoint has no parameters or request body.`,
        `endpoints[${i}].params`
      );
    }

    ep.params.forEach((p, pi) => {
      if (!p.name.trim()) {
        add("warning", `${label}: parameter ${pi + 1} has no name.`);
      }
      if (p.location === "path" && !p.required) {
        add(
          "error",
          `${label}: path parameter "${p.name}" must be marked required.`,
          `endpoints[${i}].params[${pi}]`
        );
      }
    });

    if (ep.responses.length === 0) {
      add("warning", `${label}: no responses defined.`, `endpoints[${i}].responses`);
    }
    ep.responses.forEach((r, ri) => {
      if (!/^\d{3}$/.test(r.statusCode)) {
        add(
          "warning",
          `${label}: response ${ri + 1} status code "${r.statusCode}" is not a 3-digit code.`
        );
      }
    });
  });

  /* ---- Score ---- */
  // Start at 100, deduct per issue
  let score = 100;
  for (const issue of issues) {
    if (issue.level === "error") score -= 15;
    else if (issue.level === "warning") score -= 5;
    else score -= 1;
  }
  score = Math.max(0, Math.min(100, score));

  return { score, issues };
}