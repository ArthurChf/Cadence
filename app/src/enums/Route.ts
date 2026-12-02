export const Route = {
    TODAY: '/today',
    PROGRAM: '/program',
    PROGRAM_CREATE_PLANNED_SESSION: '/program/create-session',
    PROGRAM_EDIT_PLANNED_SESSION: '/program/session/:id',
    PROGRESS: '/progress',
    SETTINGS: '/settings'
} as const;

export type RouteType = typeof Route[keyof typeof Route];
