"use client";

import { useState } from "react";
import { ApiSpecConfig, ExportFormat } from "@/types/api-doc";
import { generate, FORMAT_META } from "@/lib/generator";

interface Props {
  config: ApiSpecConfig;
}

export default function BatchPanel({ config }: Props) {
  const [count, setCount] = useState(3);
  const [format, setFormat] = useState<ExportFormat>("openapi-json");
  const [busy, setBusy] = useState(false);

  // Deterministic variations: append a suffix to title/version + tag
  const buildVariant = (i: number): ApiSpecConfig => ({
    ...config,
    title: `${config.title} (Variant ${i + 1})`,
    version: `${config.version.split(".")[0]}.${i + 1}.0`,
    description: `${config.description} — Variation ${i + 1}.`,
    tags: [...config.tags, `variant-${i + 1}`],
  });

  const downloadAll = async () => {
    setBusy(true);
    for (let i = 0; i < count; i++) {
      const variant = buildVariant(i);
      const content = generate(variant, format);
      const meta = FORMAT_META[format];
      const blob = new Blob([content], { type: meta.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${meta.filename.replace(/(\.[^.]+)$/, `-v${i + 1}$1`)}`;
      a.click();
      URL.revokeObjectURL(url);
      // Slight delay so browsers don't block multiple downloads
      await new Promise((r) => setTimeout(r, 200));
    }
    setBusy(false);
  };

  return (
    <section className="mt-8 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="mb-3 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Batch Generation
      </h2>
      <p className="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        Generate multiple numbered variations of the current config. Each variation
        gets an incremented version and tag.
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">
            Number of variants
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            className="w-24 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">
            Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFormat)}
            className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          >
            {Object.entries(FORMAT_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={downloadAll}
          disabled={busy}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {busy ? "Generating…" : `Download ${count} file${count > 1 ? "s" : ""}`}
        </button>
      </div>
    </section>
  );
}