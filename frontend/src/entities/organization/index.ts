// Public API of entities/organization. Server code (api/) is imported by path, never from here.
export {
    useOrganizationQuery,
    useUpdateOrganization,
    organizationKeys,
    type Organization,
    type OrganizationUpdate,
} from "./model/useOrganization";
