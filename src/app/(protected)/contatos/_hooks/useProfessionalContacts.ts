/**
 * Hook para listar e atualizar contatos do profissional com filtros e paginação.
 *
 * @module useProfessionalContacts
 * @author agendaflow.com.br
 */
'use client';

import {
    createContactAction,
    deleteContactAction,
    listContactsAction,
    patchContactAction,
} from '@/actions/contacts';
import type {
    CreateContactDto,
    ProfessionalContactPatchBody,
    ProfessionalContactStage,
} from '@/api/contacts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface UseProfessionalContactsParams {
    search?: string;
    stage?: ProfessionalContactStage;
    tag?: string;
    limit?: number;
    cursor?: string;
}

export function useProfessionalContacts(params: UseProfessionalContactsParams = {}) {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: [
            'professional',
            'contacts',
            params.search ?? '',
            params.stage ?? '',
            params.tag ?? '',
            params.cursor ?? '',
        ],
        queryFn: () => listContactsAction(params),
    });

    const createContact = useMutation({
        mutationFn: (body: CreateContactDto) => createContactAction(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const patchContact = useMutation({
        mutationFn: ({ id, body }: { id: string; body: ProfessionalContactPatchBody }) =>
            patchContactAction(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const deleteContact = useMutation({
        mutationFn: (id: string) => deleteContactAction(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    return {
        contacts: query.data ?? [],
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
        createContact,
        patchContact,
        deleteContact,
    };
}
