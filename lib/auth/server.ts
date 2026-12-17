import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";

function validateAuthEnv(): void {
  if (!process.env.NEON_AUTH_BASE_URL) {
    throw new Error("NEON_AUTH_BASE_URL is not set in environment variables.");
  }
  if (!process.env.NEON_AUTH_COOKIE_SECRET) {
    throw new Error("NEON_AUTH_COOKIE_SECRET is not set in environment variables.");
  }
}

function hasRequiredAuthEnv(): boolean {
  return Boolean(
    process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET
  );
}

const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
  },
});

type AuthRouteHandler = ReturnType<NeonAuth["handler"]>["GET"];

function guardHandler(fn: AuthRouteHandler): AuthRouteHandler {
  return (request, context) => {
    validateAuthEnv();
    return fn(request, context);
  };
}

/**
 * Server-side Neon Auth singleton.
 * Validates required environment variables on runtime calls when unconfigured
 * while allowing static unit-test imports with mocked `@neon/auth/next/server`.
 */
export const auth: NeonAuth = new Proxy(neonAuth, {
  get(target, prop, receiver) {
    if (hasRequiredAuthEnv()) {
      return Reflect.get(target, prop, receiver);
    }

    if (prop === "handler") {
      return () => {
        const handlers = target.handler();
        if (hasRequiredAuthEnv()) {
          return handlers;
        }
        return {
          GET: guardHandler(handlers.GET),
          POST: guardHandler(handlers.POST),
          PUT: guardHandler(handlers.PUT),
          DELETE: guardHandler(handlers.DELETE),
          PATCH: guardHandler(handlers.PATCH),
        };
      };
    }

    const value = Reflect.get(target, prop, receiver);
    if (typeof value === "function") {
      return (...args: unknown[]) => {
        validateAuthEnv();
        return (value as (...fnArgs: unknown[]) => unknown).apply(target, args);
      };
    }

    return value;
  },
});
