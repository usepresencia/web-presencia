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
import { Errors as ErrorMessages } from '@/lib/errors/messages';
import { buildHeaders } from './_client';

async function runPoliciesAction<T>(
    fn: (headers: Record<string, string>) => Promise<T>,
): Promise<T> {
    const session = await requireSession();
    try {
        return await fn(buildHeaders(session));
    } catch {
        throw new Error(ErrorMessages.serverError);
    }
}

export async function getPoliciesAction(): Promise<PresenciaPoliciesDTO> {
    return runPoliciesAction(headers => getPolicies(headers));
}

export async function updateBusinessContextAction(
    context: string,
): Promise<UpdatePolicyResponseDTO> {
    return runPoliciesAction(headers => updateBusinessContext(context, headers));
}

export async function updateBookingPolicyAction(
    body: UpdateBookingPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    return runPoliciesAction(headers => updateBookingPolicy(body, headers));
}

export async function updateCancellationPolicyAction(
    body: UpdateCancellationPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    return runPoliciesAction(headers => updateCancellationPolicy(body, headers));
}

export async function updateEscalationPolicyAction(
    body: UpdateEscalationPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    return runPoliciesAction(headers => updateEscalationPolicy(body, headers));
}

export async function updateContentPolicyAction(
    body: UpdateContentPolicyDTO,
): Promise<UpdatePolicyResponseDTO> {
    return runPoliciesAction(headers => updateContentPolicy(body, headers));
}

export async function listEscalationsAction(
    query: ListEscalationsQueryDTO = {},
): Promise<EscalationListResponseDTO> {
    return runPoliciesAction(headers => listEscalations(query, headers));
}

export async function getEscalationAction(id: string): Promise<EscalationDetailDTO> {
    return runPoliciesAction(headers => getEscalation(id, headers));
}

export async function resolveEscalationAction(
    id: string,
    body: ResolveEscalationDTO,
): Promise<EscalationDetailDTO> {
    return runPoliciesAction(headers => resolveEscalation(id, body, headers));
}
