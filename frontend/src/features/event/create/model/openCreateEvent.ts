// The create-event dialog lives in the navbar; other buttons (e.g. "Get Started" on the overview)
// open it by dispatching this window event instead of looking the dialog up by element id.
export const OPEN_CREATE_EVENT = "eventmaster:open-create-event";

export const openCreateEventDialog = () => window.dispatchEvent(new Event(OPEN_CREATE_EVENT));
