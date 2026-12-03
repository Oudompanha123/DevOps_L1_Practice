import { http } from "@/shared/api/http";
import type { ApiResponse } from "@/shared/api/types";
import type { CategoryOption } from "@/entities/category/model/useCategories";

const ENDPOINT = {
    ALL: "categories",
};

/** Every category of the organization (the API pages them; 100 covers any real organization). */
const getAll = async (): Promise<CategoryOption[]> => {
    const { data } = await http.get<ApiResponse<CategoryOption[]>>(ENDPOINT.ALL, { params: { offset: 1, limit: 100 } });
    return Array.isArray(data.payload) ? data.payload : [];
};

/** Client-side category API (React Query hooks live in `model/`). */
export const categoryApi = {
    getAll,
};
