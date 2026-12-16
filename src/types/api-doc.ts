export type AuthType = "none" | "bearer" | "apiKey" | "basic" | "oauth2";

export interface ApiParam {
  id: string;
  name: string;
  location: "path" | "query" | "header" | "body";
  type: string;
  required: boolean;
  description: string;
  example: string;
}

export interface ApiResponse {
  id: string;
  statusCode: string;
  description: string;
  example: string;
}

export interface ApiEndpoint {
  id: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  summary: string;
  description: string;
  params: ApiParam[];
  responses: ApiResponse[];
}

export interface ApiAuthConfig {
  type: AuthType;
  headerName: string;
  schemeName: string;
  tokenUrl: string;
}

export interface ApiSpecConfig {
  title: string;
  version: string;
  description: string;
  baseUrl: string;
  auth: ApiAuthConfig;
  endpoints: ApiEndpoint[];
  tags: string[];
}

export type ExportFormat = "openapi-yaml" | "openapi-json" | "markdown" | "html";