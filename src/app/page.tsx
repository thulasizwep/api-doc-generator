"use client";

import { useEffect, useState } from "react";
import { ApiSpecConfig, ExportFormat } from "@/types/api-doc";
import { DEFAULT_CONFIG } from "@/lib/defaults";
import { generate, FORMAT_META } from "@/lib/generator";
import { validateConfig } from "@/lib/validation";
import ParameterConfig from "@/components/ParameterConfig";
import TemplatePicker from "@/components/TemplatePicker";
import BatchPanel from "@/components/BatchPanel";
import ValidationPanel from "@/components/ValidationPanel";

const STORAGE_KEY = "api-doc-generator-config";

const FORMATS: ExportFormat[] = [
  "openapi-yaml",
  "openapi-json",
  "markdown",
  "html",
];

function loadInitialConfig(): ApiSpecConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return DEFAULT_CONFIG;
  try {
    return JSON.parse(saved) as ApiSpecConfig;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function Home() {
  const [config, setConfig] = useState<ApiSpecConfig>(loadInitialConfig);
  const [format, setFormat] = useState<ExportFormat>("openapi-yaml");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const output = generate(config, format);
  const meta = FORMAT_META[format];
  const validation = validateConfig(config);

  const download = () => {
    const blob = new Blob([output], { type: meta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = meta.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
          API Documentation Generator
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Configure your API parameters, then preview and export documentation.
        </p>
      </header>

      <TemplatePicker onApply={setConfig} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <ParameterConfig config={config} onChange={setConfig} />
          <ValidationPanel result={validation} />
          <BatchPanel config={config} />
        </div>

        <div className="lg:sticky lg:top-8 lg:self-start">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Preview
            </h2>
            <div className="flex flex-wrap items-center gap-1">
              {FORMATS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    format === f
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                  }`}
                >
                  {FORMAT_META[f].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3 flex gap-2">
            <button
              onClick={download}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Download {meta.filename}
            </button>
            <button
              onClick={copy}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          <pre className="max-h-[70vh] overflow-auto rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {output}
          </pre>
        </div>
      </div>
    </main>
  );
}