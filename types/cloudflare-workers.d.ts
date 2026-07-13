// Type stubs for Vercel / non-Cloudflare builds.
// The real types come from @cloudflare/workers-types when building with Wrangler.
declare module "cloudflare:workers" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const env: Record<string, any>;
}

// Minimal Cloudflare Workers type stubs for files that reference CF types.
// These are only needed when type-checking outside the Wrangler/Vite environment.
declare type Fetcher = {
  fetch: (request: Request) => Promise<Response>;
};

declare type D1Database = any;
declare type R2Bucket = any;
declare type DurableObjectNamespace = any;
declare type KVNamespace = any;
declare type Queue = any;
declare type ServiceBinding = any;
declare type VectorizeIndex = any;
declare type Ai = any;
