'use server';

import {
    getEscalation,
    getPolicies,
    listEscalations,
    resolveEscalation,
    updateBookingPolicy,
    updateBusinessContext,
    updateCancellationPolicy,
    updateContentPolicy,
    updateEscalationPolicy,
    type EscalationDetailDTO,
    type EscalationListResponseDTO,
    type ListEscalationsQueryDTO,
    type PresenciaPoliciesDTO,
    type ResolveEscalationDTO,
    type UpdateBookingPolicyDTO,
    type UpdateCancellationPolicyDTO,
    type UpdateContentPolicyDTO,
    type UpdateEscalationPolicyDTO,
    type UpdatePolicyResponseDTO,
} from '@/api/presencia-policies';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getPoliciesAction(): Promise<PresenciaPoliciesDTO> {
    const session = await requireSession();
    return getPolicies(buildHeaders(session));
}

export async function updateBusinessContextAction(
    context: string,
): Promise<UpdatePolicyResponseDTO> {
    const session = await requireSession();
    return updateBusinessContext(context, buildHeaders(session));
}

export async function updateBookingPolicyAction(
    body: UpdateBookingPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    const session = await requireSession();
    return updateBookingPolicy(body, buildHeaders(session));
}

export async function updateCancellationPolicyAction(
    body: UpdateCancellationPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    const session = await requireSession();
    return updateCancellationPolicy(body, buildHeaders(session));
}

export async function updateEscalationPolicyAction(
    body: UpdateEscalationPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    const session = await requireSession();
    return updateEscalationPolicy(body, buildHeaders(session));
}

export async function updateContentPolicyAction(
    body: UpdateContentPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    const session = await requireSession();
    return updateContentPolicy(body, buildHeaders(session));
}

export async function listEscalationsAction(
    query: ListEscalationsQueryDTO = {},
): Promise<EscalationListResponseDTO> {
    const session = await requireSession();
    return listEscalations(query, buildHeaders(session));
}

export async function getEscalationAction(id: string): Promise<EscalationDetailDTO> {
    const session = await requireSession();
    return getEscalation(id, buildHeaders(session));
}

export async function resolveEscalationAction(
    id: string,
    body: ResolveEscalationDTO,
): Promise<EscalationDetailDTO> {
    const session = await requireSession();
    return resolveEscalation(id, body, buildHeaders(session));
}
