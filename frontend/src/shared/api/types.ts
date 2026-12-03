/** Success envelope used by every Spring endpoint: `{ message, payload, status, localDateTime }`. */
export interface ApiResponse<T> {
    message: string;
    payload: T;
    status: string;
    localDateTime?: string;
    /** paginated lists only */
    totalRecord?: number;
}

/**
 * What a failed request rejects with (see `http.ts`): the backend's message plus the HTTP status.
 * Spring answers errors as ProblemDetail (`detail`, `title`, optional `Errors` per field).
 */
export interface ApiError {
    message: string;
    status?: number;
    /** field -> message, from the backend's validation errors */
    fieldErrors?: Record<string, string>;
    /** raw response body */
    data?: unknown;
}

export const isApiError = (e: unknown): e is ApiError =>
    typeof e === "object" && e !== null && "message" in e && typeof (e as ApiError).message === "string";
