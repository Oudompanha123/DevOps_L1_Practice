"use client";

import { useQuery } from "@tanstack/react-query";
import { categoryApi } from "@/entities/category/api/category-api";

export interface CategoryOption {
    categoryId: number;
    categoryName: string;
}

export const categoryKeys = {
    all: ["categories"] as const,
};

/** All of the organization's event categories, cached and shared by every screen that asks. */
export function useCategoriesQuery(enabled = true) {
    return useQuery({
        queryKey: categoryKeys.all,
        queryFn: categoryApi.getAll,
        enabled,
        // categories are created from other screens too: refetch each time a form opens
        staleTime: 0,
    });
}

/** Just the list (empty while loading or on error), for forms that only need the options. */
export function useCategories(enabled = true): CategoryOption[] {
    return useCategoriesQuery(enabled).data ?? [];
}
