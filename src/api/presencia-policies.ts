import { apiGet, apiPost, apiPut } from './_client';

export interface PresenciaPoliciesDTO {
    id: string;
    tenantId: string;
    businessContext: string;
    escalationAdminPhones: string[];
    operational: {
        maxAdvanceBookingDays: number;
        minAdvanceBookingDays: number;
        allowReschedule: boolean;
        maxReschedules: number;
        rescheduleDeadlineHours: number;
        allowCancellation: boolean;
        cancellationDeadlineHours: number;
    };
    content: {
        canTalkAboutPricing: boolean;
        canTalkAboutPromo: boolean;
        canTalkAboutAvailability: boolean;
        forbiddenTopics: string[];
    };
    escalation: {
        escalateOnLegalThreat: boolean;
        abusiveLanguageThreshold: number;
        offTopicThreshold: number;
        toolErrorThreshold: number;
        frustratedHighThreshold: number;
        dataNotFoundThreshold: number;
    };
    updatedAt: string;
}

export interface UpdateBookingPolicyDTO {
    maxAdvanceBookingDays?: number;
    minAdvanceBookingDays?: number;
    allowReschedule?: boolean;
    maxReschedules?: number;
    rescheduleDeadlineHours?: number;
}

export interface UpdateCancellationPolicyDTO {
    allowCancellation?: boolean;
    cancellationDeadlineHours?: number;
}

export interface UpdateContentPolicyDTO {
    canTalkAboutPricing?: boolean;
    canTalkAboutPromo?: boolean;
    canTalkAboutAvailability?: boolean;
    forbiddenTopics?: string[];
}

export interface UpdateEscalationPolicyDTO {
    escalateOnLegalThreat?: boolean;
    abusiveLanguageThreshold?: number;
    offTopicThreshold?: number;
    toolErrorThreshold?: number;
    frustratedHighThreshold?: number;
    dataNotFoundThreshold?: number;
    escalationAdminPhones?: string[];
}

export interface UpdatePolicyResponseDTO {
    id: string;
    tenantId: string;
    updatedAt: string;
    message: string;
}

export type EscalationReason =
    | 'legal_threat'
    | 'abusive_language'
    | 'repeated_off_topic'
    | 'tool_error_after_retries'
    | 'frustrated_high'
    | 'data_not_found';

export type EscalationStatus = 'pending' | 'resolved';
export type EscalationPriority = 'critical' | 'high' | 'normal';

export interface EscalationListItemDTO {
    id: string;
    tenantId: string;
    contactName: string;
    contactPhone: string;
    reason: EscalationReason;
    priority: EscalationPriority;
    createdAt: string;
    notificationSentAt?: string;
    resolvedAt?: string;
    conversationPreview: string[];
}

export interface EscalationDetailDTO {
    id: string;
    tenantId: string;
    conversationId: string;
    contactId?: string;
    contactName: string;
    contactPhone: string;
    reason: EscalationReason;
    priority: EscalationPriority;
    context: Record<string, unknown>;
    createdAt: string;
    notificationSentAt?: string;
    resolvedAt?: string;
    conversationHistory: Array<{ sender: string; message: string; timestamp: string }>;
}

export interface EscalationListResponseDTO {
    escalations: EscalationListItemDTO[];
    pagination: { page: number; limit: number; total: number };
}

export interface ListEscalationsQueryDTO {
    dateFrom?: string;
    dateTo?: string;
    status?: EscalationStatus;
    reason?: EscalationReason;
    contactPhone?: string;
    page?: number;
    limit?: number;
}

export interface ResolveEscalationDTO {
    notes?: string;
    reactivatePresencia?: boolean;
}

const BASE = '/admin/presencia';

export const getPolicies = (h: Record<string, string>) =>
    apiGet<PresenciaPoliciesDTO>(`${BASE}/policies`, h);

export const updateBusinessContext = (context: string, h: Record<string, string>) =>
    apiPut<UpdatePolicyResponseDTO>(`${BASE}/policies/business-context`, { context }, h);

export const updateBookingPolicy = (body: UpdateBookingPolicyDTO, h: Record<string, string>) =>
    apiPut<UpdatePolicyResponseDTO>(`${BASE}/policies/operational/booking`, body, h);

export const updateCancellationPolicy = (
    body: UpdateCancellationPolicyDTO,
    h: Record<string, string>,
) => apiPut<UpdatePolicyResponseDTO>(`${BASE}/policies/operational/cancellation`, body, h);

export const updateEscalationPolicy = (
    body: UpdateEscalationPolicyDTO,
    h: Record<string, string>,
) => apiPut<UpdatePolicyResponseDTO>(`${BASE}/policies/escalation`, body, h);

export const updateContentPolicy = (body: UpdateContentPolicyDTO, h: Record<string, string>) =>
    apiPut<UpdatePolicyResponseDTO>(`${BASE}/policies/content`, body, h);

export const listEscalations = (query: ListEscalationsQueryDTO, h: Record<string, string>) => {
    const p = new URLSearchParams();
    if (query.status) p.set('status', query.status);
    if (query.reason) p.set('reason', query.reason);
    if (query.dateFrom) p.set('dateFrom', query.dateFrom);
    if (query.dateTo) p.set('dateTo', query.dateTo);
    if (query.contactPhone) p.set('contactPhone', query.contactPhone);
    if (query.page) p.set('page', String(query.page));
    if (query.limit) p.set('limit', String(query.limit));
    const qs = p.toString();
    return apiGet<EscalationListResponseDTO>(`${BASE}/escalations${qs ? `?${qs}` : ''}`, h);
};

export const getEscalation = (id: string, h: Record<string, string>) =>
    apiGet<EscalationDetailDTO>(`${BASE}/escalations/${id}`, h);

export const resolveEscalation = (
    id: string,
    body: ResolveEscalationDTO,
    h: Record<string, string>,
) => apiPost<EscalationDetailDTO>(`${BASE}/escalations/${id}/resolve`, body, h);
