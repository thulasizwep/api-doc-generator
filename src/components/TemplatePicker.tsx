"use client";

import { TEMPLATES, Template } from "@/lib/templates";
import { ApiSpecConfig } from "@/types/api-doc";

interface Props {
  onApply: (config: ApiSpecConfig) => void;
}

export default function TemplatePicker({ onApply }: Props) {
  const apply = (t: Template) => {
    if (!confirm(`Replace current config with "${t.name}" template?`)) return;
    onApply(t.build());
  };

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Template Library
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => apply(t)}
            className="rounded-lg border border-neutral-200 p-4 text-left transition hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:border-neutral-600 dark:hover:bg-neutral-900"
          >
            <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {t.name}
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {t.description}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}