// Public API of entities/agenda. Server code (api/) is imported by path, never from here.
export { AgendaComponent } from "./ui/AgendaComponent";
export {
    useAgendaQuery,
    useCreateAgenda,
    useUpdateAgenda,
    useDeleteAgenda,
    agendaKeys,
    type AgendaItem,
} from "./model/useAgenda";
