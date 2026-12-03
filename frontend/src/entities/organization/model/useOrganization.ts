"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationApi } from "@/entities/organization/api/organization-api";

export interface Organization {
    orgId: number;
    code?: string;
    orgName?: string;
    address?: string;
    logo?: string;
}

export interface OrganizationUpdate {
    orgName: string;
    address: string;
    /** new logo URL, or null to keep the current one */
    logo: string | null;
}

export const organizationKeys = {
    current: ["organization", "current"] as const,
};

/**
 * The signed-in member's organization. The login token only holds a snapshot from sign-in time,
 * so screens read the live one from here; the navbar and the profile page share this cache.
 */
export function useOrganizationQuery(enabled = true) {
    return useQuery({
        queryKey: organizationKeys.current,
        queryFn: organizationApi.getCurrent,
        enabled,
    });
}

/** Saves the organization and puts the result straight into the shared cache (navbar included). */
export function useUpdateOrganization() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ orgId, body }: { orgId: number; body: OrganizationUpdate }) => organizationApi.update(orgId, body),
        onSuccess: (organization) => queryClient.setQueryData(organizationKeys.current, organization),
    });
}
