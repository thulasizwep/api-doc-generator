import { ApiSpecConfig } from "@/types/api-doc";

export interface Template {
  id: string;
  name: string;
  description: string;
  build: () => ApiSpecConfig;
}

export const TEMPLATES: Template[] = [
  {
    id: "rest-crud",
    name: "REST CRUD API",
    description: "Standard Create / Read / Update / Delete for a single resource.",
    build: () => ({
      title: "Products API",
      version: "1.0.0",
      description: "CRUD operations for managing products.",
      baseUrl: "https://api.example.com/v1",
      auth: {
        type: "bearer",
        headerName: "Authorization",
        schemeName: "bearerAuth",
        tokenUrl: "",
      },
      tags: ["products"],
      endpoints: [
        {
          id: "t-ep-1",
          method: "GET",
          path: "/products",
          summary: "List products",
          description: "Returns all products.",
          params: [
            {
              id: "t-p-1",
              name: "page",
              location: "query",
              type: "integer",
              required: false,
              description: "Page number",
              example: "1",
            },
          ],
          responses: [
            {
              id: "t-r-1",
              statusCode: "200",
              description: "List of products",
              example: '[{ "id": "p1", "name": "Widget" }]',
            },
          ],
        },
        {
          id: "t-ep-2",
          method: "POST",
          path: "/products",
          summary: "Create product",
          description: "Creates a new product.",
          params: [
            {
              id: "t-p-2",
              name: "name",
              location: "body",
              type: "string",
              required: true,
              description: "Product name",
              example: "Widget",
            },
            {
              id: "t-p-3",
              name: "price",
              location: "body",
              type: "number",
              required: true,
              description: "Product price",
              example: "19.99",
            },
          ],
          responses: [
            {
              id: "t-r-2",
              statusCode: "201",
              description: "Product created",
              example: '{ "id": "p1", "name": "Widget", "price": 19.99 }',
            },
          ],
        },
        {
          id: "t-ep-3",
          method: "GET",
          path: "/products/{id}",
          summary: "Get product by ID",
          description: "Returns a single product.",
          params: [
            {
              id: "t-p-4",
              name: "id",
              location: "path",
              type: "string",
              required: true,
              description: "Product ID",
              example: "p1",
            },
          ],
          responses: [
            {
              id: "t-r-3",
              statusCode: "200",
              description: "Product found",
              example: '{ "id": "p1", "name": "Widget", "price": 19.99 }',
            },
            {
              id: "t-r-4",
              statusCode: "404",
              description: "Product not found",
              example: '{ "error": "Not found" }',
            },
          ],
        },
        {
          id: "t-ep-4",
          method: "PUT",
          path: "/products/{id}",
          summary: "Update product",
          description: "Updates an existing product.",
          params: [
            {
              id: "t-p-5",
              name: "id",
              location: "path",
              type: "string",
              required: true,
              description: "Product ID",
              example: "p1",
            },
            {
              id: "t-p-6",
              name: "name",
              location: "body",
              type: "string",
              required: false,
              description: "New name",
              example: "Widget Pro",
            },
          ],
          responses: [
            {
              id: "t-r-5",
              statusCode: "200",
              description: "Product updated",
              example: '{ "id": "p1", "name": "Widget Pro" }',
            },
          ],
        },
        {
          id: "t-ep-5",
          method: "DELETE",
          path: "/products/{id}",
          summary: "Delete product",
          description: "Deletes a product by ID.",
          params: [
            {
              id: "t-p-7",
              name: "id",
              location: "path",
              type: "string",
              required: true,
              description: "Product ID",
              example: "p1",
            },
          ],
          responses: [
            {
              id: "t-r-6",
              statusCode: "204",
              description: "Product deleted",
              example: "",
            },
          ],
        },
      ],
    }),
  },
  {
    id: "graphql",
    name: "GraphQL-style API",
    description: "A single POST endpoint with query, variables, and operation name.",
    build: () => ({
      title: "GraphQL API",
      version: "1.0.0",
      description: "GraphQL endpoint for querying and mutating data.",
      baseUrl: "https://api.example.com/graphql",
      auth: {
        type: "bearer",
        headerName: "Authorization",
        schemeName: "bearerAuth",
        tokenUrl: "",
      },
      tags: ["graphql"],
      endpoints: [
        {
          id: "g-ep-1",
          method: "POST",
          path: "/",
          summary: "Execute GraphQL query",
          description: "Send a GraphQL query or mutation.",
          params: [
            {
              id: "g-p-1",
              name: "query",
              location: "body",
              type: "string",
              required: true,
              description: "GraphQL query string",
              example: "{ users { id name } }",
            },
            {
              id: "g-p-2",
              name: "variables",
              location: "body",
              type: "object",
              required: false,
              description: "Variables for the query",
              example: "{}",
            },
          ],
          responses: [
            {
              id: "g-r-1",
              statusCode: "200",
              description: "Query result",
              example: '{ "data": { "users": [] } }',
            },
          ],
        },
      ],
    }),
  },
  {
    id: "webhook",
    name: "Webhook Receiver",
    description: "Inbound webhook endpoint with signature verification and event types.",
    build: () => ({
      title: "Webhook Receiver API",
      version: "1.0.0",
      description: "Receives and verifies webhook events from external services.",
      baseUrl: "https://api.example.com",
      auth: {
        type: "apiKey",
        headerName: "X-Webhook-Signature",
        schemeName: "webhookSignature",
        tokenUrl: "",
      },
      tags: ["webhooks"],
      endpoints: [
        {
          id: "w-ep-1",
          method: "POST",
          path: "/webhooks/events",
          summary: "Receive webhook event",
          description: "Accepts a signed webhook payload.",
          params: [
            {
              id: "w-p-1",
              name: "event",
              location: "body",
              type: "string",
              required: true,
              description: "Event type",
              example: "user.created",
            },
            {
              id: "w-p-2",
              name: "data",
              location: "body",
              type: "object",
              required: true,
              description: "Event payload",
              example: '{ "id": "u1" }',
            },
          ],
          responses: [
            {
              id: "w-r-1",
              statusCode: "200",
              description: "Event received",
              example: '{ "received": true }',
            },
            {
              id: "w-r-2",
              statusCode: "401",
              description: "Invalid signature",
              example: '{ "error": "Invalid signature" }',
            },
          ],
        },
      ],
    }),
  },
];