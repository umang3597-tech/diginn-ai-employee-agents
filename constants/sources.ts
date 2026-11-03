export const EVENT_SOURCES = {
    APOLLO: {
        id: 'APOLLO_KINO',
        name: 'Apollo Kino',
        color: 'bg-red-500/20 text-red-300 border-red-500/30'
    },
    FORUM: {
        id: 'FORUM_CINEMAS',
        name: 'Forum Cinemas',
        color: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    BILESU_SERVIS: {
        id: 'BILESU_SERVISS',
        name: 'Biļešu Serviss',
        color: 'bg-orange-500/20 text-orange-300 border-orange-500/30'
    },
    BILESU_PARADIZE: {
        id: 'BILESU_PARADIZE',
        name: 'Biļešu Paradīze',
        color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
    },
    AULA: {
        id: 'AULA',
        name: 'Aula',
        color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
    },
    BEZRINDAS: {
        id: 'BEZRINDAS',
        name: 'BezRindas',
        color: 'bg-green-500/20 text-green-300 border-green-500/30'
    },
};

export type EventSourceId = keyof typeof EVENT_SOURCES;
