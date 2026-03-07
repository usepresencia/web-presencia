/**
 * Hook para listar e atualizar contatos do profissional com filtros e paginação.
 *
 * @module useProfessionalContacts
 * @author agendaflow.com.br
 */
'use client';

import {
    createProfessionalContact,
    deleteProfessionalContact,
    getProfessionalContacts,
    patchProfessionalContact,
    type CreateContactDto,
    type ProfessionalContactPatchBody,
    type ProfessionalContactStage,
} from '@/lib/api-client';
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
        queryFn: () => getProfessionalContacts(params),
    });

    const createContact = useMutation({
        mutationFn: (body: CreateContactDto) => createProfessionalContact(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const patchContact = useMutation({
        mutationFn: ({ id, body }: { id: string; body: ProfessionalContactPatchBody }) =>
            patchProfessionalContact(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const deleteContact = useMutation({
        mutationFn: (id: string) => deleteProfessionalContact(id),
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
