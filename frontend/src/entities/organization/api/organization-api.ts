import { http } from "@/shared/api/http";
import type { ApiResponse } from "@/shared/api/types";
import type { Organization, OrganizationUpdate } from "@/entities/organization/model/useOrganization";

const ENDPOINT = {
    CURRENT: "profiles/organization",
    UPDATE: (orgId: number) => `profiles/update-organization/${orgId}`,
};

/** The signed-in member's organization. */
const getCurrent = async (): Promise<Organization> => {
    const { data } = await http.get<ApiResponse<Organization>>(ENDPOINT.CURRENT);
    return data.payload;
};

/** Saves name, address and (optionally) logo; `logo: null` keeps the current one. */
const update = async (orgId: number, body: OrganizationUpdate): Promise<Organization> => {
    const { data } = await http.put<ApiResponse<Organization>>(ENDPOINT.UPDATE(orgId), body);
    return data.payload;
};

/** Client-side organization API (React Query hooks live in `model/`). */
export const organizationApi = {
    getCurrent,
    update,
};
