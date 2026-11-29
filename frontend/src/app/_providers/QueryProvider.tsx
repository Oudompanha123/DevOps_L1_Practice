"use client";

import { useState, type ReactNode } from "react";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/types";

/** Don't retry what a retry can't fix: auth, missing and validation errors. */
const shouldRetry = (failureCount: number, error: unknown) => {
  const status = isApiError(error) ? error.status : undefined;
  if (status && status >= 400 && status < 500) return false;
  return failureCount < 2;
};

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // reuse data for 30 s before refetching in the background
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
    // A mutation without its own onError still tells the user what went wrong.
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        if (mutation.options.onError) return;
        toast.error(isApiError(error) ? error.message : "Something went wrong.");
      },
    }),
  });
}

/** One QueryClient per browser tab (created once per mount, never shared between server requests). */
export default function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
