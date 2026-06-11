/**
 * Hook para listar e gerenciar conexões de calendário (Google Calendar).
 * Usa GET /professional/me/google-calendar/connections.
 *
 * @module useCalendarioConnections
 * @author agendaflow.com.br
 */
'use client';

import { getCalendarConnectionsAction } from '@/actions/google-calendar';
import type { GoogleCalendarConnection } from '@/api/google-calendar';
import { Calendar as CalendarMessages } from '@/lib/errors/messages';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';

export interface CalendarConnectionListItem {
    id: string;
    name: string;
    provider: 'google';
    calendarId?: string;
    isDefault: boolean;
    watchActive?: boolean;
    watchExpiration?: string;
    createdAt?: string;
}

function mapConnectionToListItem(connection: GoogleCalendarConnection): CalendarConnectionListItem {
    const name =
        connection.calendarId === 'primary' ? 'Google Calendar (principal)' : connection.calendarId;
    return {
        id: connection.id,
        name,
        provider: 'google',
        calendarId: connection.calendarId,
        isDefault: true,
        watchActive: connection.watchActive,
        watchExpiration: connection.watchExpiration,
        createdAt: connection.createdAt,
    };
}

export function useCalendarioConnections() {
    const queryClient = useQueryClient();
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const {
        data: connectionsResponse,
        isLoading: loading,
        error,
        refetch,
    } = useQuery({
        queryKey: ['professional', 'google-calendar', 'connections'],
        queryFn: () => getCalendarConnectionsAction(),
    });

    const connections = useMemo(() => {
        const conn = connectionsResponse?.connection;
        if (!conn) return [];
        return [mapConnectionToListItem(conn)];
    }, [connectionsResponse]);

    const loadError = error ? CalendarMessages.loadError : null;

    const loadInitial = useCallback(() => {
        queryClient.invalidateQueries({
            queryKey: ['professional', 'google-calendar', 'connections'],
        });
    }, [queryClient]);

    useEffect(() => {
        if (connections.length === 1 && !selectedId) {
            setSelectedId(connections[0].id);
        }
    }, [connections, selectedId]);

    const handleSelect = useCallback((id: string) => {
        setSelectedId(id);
    }, []);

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
        refetch,
    };
}
