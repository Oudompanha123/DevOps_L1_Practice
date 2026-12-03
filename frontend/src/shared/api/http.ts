import axios, { type AxiosError } from "axios";
import { getSession, signOut } from "next-auth/react";
import type { ApiError } from "./types";

/**
 * Axios client for calling the Spring API from client components (used by the services in
 * `entities/*\/api/*.service.ts` and the React Query hooks built on them).
 *
 * Requests go to `/backend/...` on this Next.js app, and `next.config.mjs` rewrites them to
 * `API_URL` on the server. The browser never needs the API's address (in Docker it is
 * `host.docker.internal:8899`, which browsers can't reach), and there is no CORS to configure.
 *
 * Server components and server actions keep calling `API_URL` directly with `headerToken()`.
 */
export const http = axios.create({
    baseURL: "/backend/",
    headers: { "Content-Type": "application/json" },
});

// attach the API token stored in the next-auth session
http.interceptors.request.use(async (request) => {
    const session = await getSession();
    const token = session?.user?.token;
    if (token) request.headers.Authorization = `Bearer ${token}`;
    return request;
});

type ProblemBody = {
    message?: string;
    detail?: string;
    title?: string;
    Errors?: Record<string, string>;
};

// turn every failure into an ApiError; an expired token signs the user out
http.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ProblemBody>) => {
        const response = error.response;
        if (!response) {
            const offline: ApiError = { message: "Cannot reach the server. Please try again." };
            return Promise.reject(offline);
        }

        const body = response.data ?? {};
        const fieldErrors = body.Errors && typeof body.Errors === "object" ? body.Errors : undefined;
        const message =
            (fieldErrors && Object.values(fieldErrors).join(", ")) ||
            body.detail ||
            body.message ||
            body.title ||
            response.statusText ||
            "Something went wrong.";

        if (response.status === 401) {
            signOut({ callbackUrl: "/login" });
        }

        const apiError: ApiError = { message, status: response.status, fieldErrors, data: body };
        return Promise.reject(apiError);
    },
);
