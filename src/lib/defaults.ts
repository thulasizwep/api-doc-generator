import { ApiSpecConfig, ApiEndpoint, ApiParam } from "@/types/api-doc";

export const DEFAULT_CONFIG: ApiSpecConfig = {
  title: "Users API",
  version: "1.0.0",
  description: "A sample REST API for managing users.",
  baseUrl: "https://api.example.com/v1",
  auth: {
    type: "bearer",
    headerName: "Authorization",
    schemeName: "bearerAuth",
    tokenUrl: "",
  },
  tags: ["users", "auth"],
  endpoints: [
    {
      id: "ep-1",
      method: "GET",
      path: "/users",
      summary: "List all users",
      description: "Returns a paginated list of users.",
      params: [
        {
          id: "p-1",
          name: "limit",
          location: "query",
          type: "integer",
          required: false,
          description: "Maximum number of users to return",
          example: "20",
        },
      ],
      responses: [
        {
          id: "r-1",
          statusCode: "200",
          description: "Successful response",
          example: '[{ "id": "1", "name": "Alice" }]',
        },
      ],
    },
    {
      id: "ep-2",
      method: "POST",
      path: "/users",
      summary: "Create a user",
      description: "Creates a new user record.",
      params: [
        {
          id: "p-2",
          name: "name",
          location: "body",
          type: "string",
          required: true,
          description: "User's full name",
          example: "Alice",
        },
      ],
      responses: [
        {
          id: "r-2",
          statusCode: "201",
          description: "User created",
          example: '{ "id": "1", "name": "Alice" }',
        },
      ],
    },
  ],
};

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const EMPTY_ENDPOINT = (): ApiEndpoint => ({
  id: uid("ep"),
  method: "GET",
  path: "/",
  summary: "",
  description: "",
  params: [],
  responses: [
    {
      id: uid("r"),
      statusCode: "200",
      description: "Successful response",
      example: "",
    },
  ],
});

export const EMPTY_PARAM = (): ApiParam => ({
  id: uid("p"),
  name: "",
  location: "query",
  type: "string",
  required: false,
  description: "",
  example: "",
});