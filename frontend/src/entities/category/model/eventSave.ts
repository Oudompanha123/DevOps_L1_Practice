"use client";

import { addNewCategoryAction, storeImageAction } from "@/entities/category/api/categoryAction";
import type { CategoryOption } from "./useCategories";

/** id the event form uses for a category the user typed in (created on save) */
export const NEW_CATEGORY_ID = 88888;

/** Returns the category's id, creating it first when it was typed into the event form. */
export async function resolveCategoryId(category: CategoryOption): Promise<{ id?: number; error?: string }> {
    if (category.categoryId !== NEW_CATEGORY_ID) return { id: category.categoryId };
    const res = await addNewCategoryAction(category.categoryName);
    const id = res?.payload?.categoryId;
    return id ? { id } : { error: res?.detail ?? "Can't create the category." };
}

/** Uploads a poster image and returns its URL. */
export async function uploadPoster(file: File): Promise<string | undefined> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await storeImageAction(formData);
    return res?.payload?.fileUrl;
}
