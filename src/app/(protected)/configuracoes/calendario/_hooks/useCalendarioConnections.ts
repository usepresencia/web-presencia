/**
 * Hook para listar e gerenciar conexões de calendário (Google e Outlook).
 * Usa GET /professional/me/calendar/connections.
 *
 * @module useCalendarioConnections
 * @author presencia.com.br
 */
'use client';

import {
    deleteCalendarConnectionAction,
    getCalendarConnectionsAction,
} from '@/actions/calendar-integration';
import type { CalendarConnectionItem } from '@/api/calendar-integration';
import { Calendar as CalendarMessages } from '@/lib/errors/messages';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';

export interface CalendarConnectionListItem {
    id: string;
    name: string;
    provider: 'google' | 'outlook';
    calendarId?: string | null;
    isDefault: boolean;
    watchActive?: boolean;
    watchExpiration?: string | null;
}

function mapToListItem(conn: CalendarConnectionItem): CalendarConnectionListItem {
    const providerLabel = conn.provider === 'google' ? 'Google Calendar' : 'Outlook Calendar';
    const calLabel =
        conn.calendarId && conn.calendarId !== 'primary' ? conn.calendarId : 'principal';
    return {
        id: conn.id,
        name: `${providerLabel} (${calLabel})`,
        provider: conn.provider,
        calendarId: conn.calendarId,
        isDefault: true,
        watchActive: conn.watchActive,
        watchExpiration: conn.watchExpiration,
    };
}

export function useCalendarioConnections() {
    const queryClient = useQueryClient();
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const {
        data,
        isLoading: loading,
        error,
        refetch,
    } = useQuery({
        queryKey: ['professional', 'calendar', 'connections'],
        queryFn: () => getCalendarConnectionsAction(),
    });

    const connections = useMemo(() => (data?.connections ?? []).map(mapToListItem), [data]);

    const { mutateAsync: removeConnection } = useMutation({
        mutationFn: (id: string) => deleteCalendarConnectionAction(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ['professional', 'calendar', 'connections'],
            });
        },
    });

    const loadError = error ? CalendarMessages.loadError : null;

    const loadInitial = useCallback(() => {
        void queryClient.invalidateQueries({
            queryKey: ['professional', 'calendar', 'connections'],
        });
    }, [queryClient]);

    useEffect(() => {
        if (connections.length === 1 && !selectedId) {
            setSelectedId(connections[0].id);
        }
    }, [connections, selectedId]);

    const handleSelect = useCallback((id: string) => setSelectedId(id), []);

    const selectedConnection = selectedId
        ? (connections.find(c => c.id === selectedId) ?? null)
        : null;

    return {
        connections,
        selectedId,
        selectedConnection,
        loading,
        loadError,
        loadInitial,
        handleSelect,
        removeConnection,
        refetch,
    };
}
