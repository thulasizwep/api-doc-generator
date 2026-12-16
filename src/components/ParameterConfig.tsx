"use client";

import { ApiSpecConfig, ApiEndpoint, ApiParam, AuthType } from "@/types/api-doc";
import { EMPTY_ENDPOINT, EMPTY_PARAM } from "@/lib/defaults";

interface Props {
  config: ApiSpecConfig;
  onChange: (config: ApiSpecConfig) => void;
}

const inputCls =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";

const labelCls = "mb-1 block text-xs font-medium text-neutral-500 dark:text-neutral-400";

export default function ParameterConfig({ config, onChange }: Props) {
  const update = (patch: Partial<ApiSpecConfig>) => onChange({ ...config, ...patch });

  const addEndpoint = () =>
    update({ endpoints: [...config.endpoints, EMPTY_ENDPOINT()] });

  const updateEndpoint = (id: string, patch: Partial<ApiEndpoint>) =>
    update({
      endpoints: config.endpoints.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });

  const removeEndpoint = (id: string) =>
    update({ endpoints: config.endpoints.filter((e) => e.id !== id) });

  const addParam = (epId: string) =>
    updateEndpoint(epId, {
      params: [
        ...(config.endpoints.find((e) => e.id === epId)?.params ?? []),
        EMPTY_PARAM(),
      ],
    });

  const updateParam = (epId: string, pId: string, patch: Partial<ApiParam>) => {
    const ep = config.endpoints.find((e) => e.id === epId);
    if (!ep) return;
    updateEndpoint(epId, {
      params: ep.params.map((p) => (p.id === pId ? { ...p, ...patch } : p)),
    });
  };

  const removeParam = (epId: string, pId: string) => {
    const ep = config.endpoints.find((e) => e.id === epId);
    if (!ep) return;
    updateEndpoint(epId, { params: ep.params.filter((p) => p.id !== pId) });
  };

  return (
    <div className="space-y-8">
      {/* API Metadata */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          API Metadata
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Title</label>
            <input
              className={inputCls}
              value={config.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="My API"
            />
          </div>
          <div>
            <label className={labelCls}>Version</label>
            <input
              className={inputCls}
              value={config.version}
              onChange={(e) => update({ version: e.target.value })}
              placeholder="1.0.0"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Base URL</label>
            <input
              className={inputCls}
              value={config.baseUrl}
              onChange={(e) => update({ baseUrl: e.target.value })}
              placeholder="https://api.example.com/v1"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              className={`${inputCls} min-h-20`}
              value={config.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Describe what this API does"
            />
          </div>
        </div>
      </section>

      {/* Auth */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Authentication
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Auth Type</label>
            <select
              className={inputCls}
              value={config.auth.type}
              onChange={(e) =>
                update({ auth: { ...config.auth, type: e.target.value as AuthType } })
              }
            >
              <option value="none">None</option>
              <option value="bearer">Bearer Token</option>
              <option value="apiKey">API Key</option>
              <option value="basic">Basic Auth</option>
              <option value="oauth2">OAuth 2.0</option>
            </select>
          </div>
          {config.auth.type !== "none" && (
            <div>
              <label className={labelCls}>Header Name</label>
              <input
                className={inputCls}
                value={config.auth.headerName}
                onChange={(e) =>
                  update({ auth: { ...config.auth, headerName: e.target.value } })
                }
                placeholder="Authorization"
              />
            </div>
          )}
          {config.auth.type === "oauth2" && (
            <div className="sm:col-span-2">
              <label className={labelCls}>Token URL</label>
              <input
                className={inputCls}
                value={config.auth.tokenUrl}
                onChange={(e) =>
                  update({ auth: { ...config.auth, tokenUrl: e.target.value } })
                }
                placeholder="https://auth.example.com/oauth/token"
              />
            </div>
          )}
        </div>
      </section>

      {/* Endpoints */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Endpoints ({config.endpoints.length})
          </h2>
          <button
            onClick={addEndpoint}
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
          >
            + Add Endpoint
          </button>
        </div>

        <div className="space-y-6">
          {config.endpoints.map((ep) => (
            <div
              key={ep.id}
              className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  Endpoint
                </span>
                <button
                  onClick={() => removeEndpoint(ep.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div>
                  <label className={labelCls}>Method</label>
                  <select
                    className={inputCls}
                    value={ep.method}
                    onChange={(e) =>
                      updateEndpoint(ep.id, { method: e.target.value as ApiEndpoint["method"] })
                    }
                  >
                    {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Path</label>
                  <input
                    className={inputCls}
                    value={ep.path}
                    onChange={(e) => updateEndpoint(ep.id, { path: e.target.value })}
                    placeholder="/users/{id}"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Summary</label>
                  <input
                    className={inputCls}
                    value={ep.summary}
                    onChange={(e) => updateEndpoint(ep.id, { summary: e.target.value })}
                    placeholder="Get user by ID"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Description</label>
                  <input
                    className={inputCls}
                    value={ep.description}
                    onChange={(e) => updateEndpoint(ep.id, { description: e.target.value })}
                    placeholder="Returns a single user"
                  />
                </div>
              </div>

              {/* Params */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className={labelCls}>Parameters ({ep.params.length})</span>
                  <button
                    onClick={() => addParam(ep.id)}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    + Add Param
                  </button>
                </div>
                {ep.params.length === 0 && (
                  <p className="text-xs text-neutral-400">No parameters.</p>
                )}
                <div className="space-y-2">
                  {ep.params.map((p) => (
                    <div
                      key={p.id}
                      className="grid grid-cols-2 gap-2 rounded-md bg-neutral-50 p-2 sm:grid-cols-6 dark:bg-neutral-900"
                    >
                      <input
                        className={inputCls}
                        placeholder="name"
                        value={p.name}
                        onChange={(e) => updateParam(ep.id, p.id, { name: e.target.value })}
                      />
                      <select
                        className={inputCls}
                        value={p.location}
                        onChange={(e) =>
                          updateParam(ep.id, p.id, {
                            location: e.target.value as ApiParam["location"],
                          })
                        }
                      >
                        {["query", "path", "header", "body"].map((l) => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                      <input
                        className={inputCls}
                        placeholder="type"
                        value={p.type}
                        onChange={(e) => updateParam(ep.id, p.id, { type: e.target.value })}
                      />
                      <label className="flex items-center gap-1 text-xs text-neutral-500">
                        <input
                          type="checkbox"
                          checked={p.required}
                          onChange={(e) =>
                            updateParam(ep.id, p.id, { required: e.target.checked })
                          }
                        />
                        Required
                      </label>
                      <input
                        className={`${inputCls} sm:col-span-2`}
                        placeholder="description"
                        value={p.description}
                        onChange={(e) =>
                          updateParam(ep.id, p.id, { description: e.target.value })
                        }
                      />
                      <button
                        onClick={() => removeParam(ep.id, p.id)}
                        className="col-span-2 text-left text-xs text-red-600 hover:underline sm:col-span-1"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}