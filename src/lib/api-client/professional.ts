/**
 * Cliente API para dados do profissional (serviços, disponibilidade, agendamentos).
 *
 * @module professional
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export type AppointmentStatus = 'pending' | 'confirmed' | 'finalized' | 'cancelled';

/** DTO unificado para agendamentos do profissional (card list + upcoming/recent). */
export interface ProfessionalAppointmentDTO {
    id: string;
    dateTime: string;
    status: AppointmentStatus;
    notes?: string | null;
    professionalProfileId?: string;
    serviceId?: string | null;
    serviceName?: string | null;
    clientName?: string | null;
    contactName?: string | null;
    /** Stage do contato (ex.: new, engaged, customer). Preenchido no GET por id quando disponível. */
    contactStage?: string | null;
    /** URL da foto do contato. Preenchido no GET por id quando disponível. */
    contactAvatarUrl?: string | null;
    cancellationReason?: string | null;
    addressSnapshot?: string | null;
    price?: number | null;
    priceCents?: number | null;
    durationMinutes?: number | null;
}

export interface ProfessionalAppointmentsParams {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
}

/** Body para POST /professional/me/appointments – criar agendamento manual. */
export interface CreateAppointmentBody {
    contactId: string;
    serviceId: string;
    dateTime: string;
    notes?: string;
    price?: number;
    addressSnapshot?: string;
}

/** Resposta POST /professional/me/appointments */
export interface CreateAppointmentResponse {
    id: string;
}

/** Tipos de sinal do profissional para POST .../appointments/:id/signal. */
export type ProfessionalSignalType =
    | 'on_time'
    | 'late'
    | 'no_show_unreported'
    | 'easy_client'
    | 'difficult_client'
    | 'great_client';

/** Body para POST /professional/me/appointments/:id/signal. */
export interface SubmitSignalBody {
    signals?: ProfessionalSignalType[];
}

/** Item de GET /professional/me/pending-client-reviews – avaliações pendentes (profissional ainda não enviou sinal). */
export interface PendingClientReviewDTO {
    appointmentId: string;
    serviceName: string | null;
    /** Data/hora do atendimento (ISO). */
    date: string;
    clientName: string | null;
}

/** Resposta GET /professional/me/appointments/stats */
export interface ProfessionalAppointmentStatsDTO {
    pending: number;
    confirmed: number;
    finalized: number;
    cancelled: number;
    remainingHours?: number;
    estimatedRevenueCents?: number;
}

/** Item de agendamento (upcoming/recent) – mesmo shape de ProfessionalAppointmentDTO. */
export type ProfessionalAppointmentStatsItemDto = ProfessionalAppointmentDTO;

/** Resposta GET/PATCH /professional/me/services – serviço do profissional */
export interface ProfessionalServiceDTO {
    id: string;
    tenantId: string;
    professionalProfileId: string;
    name: string;
    description: string | null;
    durationMinutes: number;
    price: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

/** Body para POST /professional/me/services */
export interface CreateServiceBody {
    name: string;
    description?: string | null;
    durationMinutes: number;
    price: number;
    imageUrl?: string | null;
}

/** Body parcial para PATCH /professional/me/services/:id */
export interface UpdateServiceBody {
    name?: string;
    description?: string | null;
    durationMinutes?: number;
    price?: number;
    imageUrl?: string | null;
    isActive?: boolean;
}

/** Resposta GET e PUT /professional/me/availability */
export interface AvailabilityResponse {
    id: string;
    professionalProfileId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    createdAt: string;
    updatedAt: string;
}

/** Item para enviar no PUT /professional/me/availability */
export interface AvailabilityItemDto {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

/** Resposta GET /professional/me/slots – horários disponíveis por dia. */
export interface AvailableSlotsResponse {
    /** Horários padrão (grade 30 min). ISO datetime strings. */
    standardStarts: string[];
    /** Horários encaixe (grade 10 min). ISO datetime strings. */
    quickFitStarts: string[];
}

/** Endereço do profissional – GET /professional/me/addresses (item da lista). Contrato: briefing_endpoints. */
export interface ProfessionalAddressDTO {
    id: string;
    label?: string | null;
    street?: string | null;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city?: string | null;
    state?: string | null;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
    [key: string]: unknown;
}

/** Body para POST /professional/me/addresses (CreateAddressDto). */
export interface CreateAddressBody {
    label?: string | null;
    street: string;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city: string;
    state: string;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
}

/** Resposta GET e body parcial PATCH /professional/me. Não enviar senha no PATCH. */
export interface ProfessionalProfile {
    allowOverrun?: boolean;
    /** Biografia do profissional. */
    bio?: string | null;
    /** URL da foto de perfil (ex.: Cloudinary). */
    photoUrl?: string | null;
    /** Nome do profissional (quando o backend expor). */
    name?: string | null;
    /** Telefone E.164 (quando o backend expor). */
    phone?: string | null;
    phoneE164?: string | null;
    /** Endereço (quando o backend expor). */
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    [key: string]: unknown;
}

/** Converte ISO ou YYYY-MM-DD para YYYY-MM-DD no fuso local (evita dateTo virar dia seguinte por UTC). */
function toLocalDateOnly(isoOrDate: string): string {
    const d = new Date(isoOrDate);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

/**
 * GET /professional/me/appointments/stats
 * Contagens para dashboard (confirmados, agendados, cancelados).
 * Auth: Bearer JWT. Tenant: header x-tenant-id.
 * Query opcionais: dateFrom, dateTo (ISO ou YYYY-MM-DD).
 */
export const professionalApi = {
    async getMyAppointmentStats(
        params?: Pick<ProfessionalAppointmentsParams, 'dateFrom' | 'dateTo'>,
    ): Promise<ProfessionalAppointmentStatsDTO> {
        const searchParams = new URLSearchParams();
        if (params?.dateFrom) {
            searchParams.set('dateFrom', toLocalDateOnly(params.dateFrom));
        }
        if (params?.dateTo) {
            searchParams.set('dateTo', toLocalDateOnly(params.dateTo));
        }
        const query = searchParams.toString();
        const endpoint = query
            ? `/professional/me/appointments/stats?${query}`
            : '/professional/me/appointments/stats';
        const data = await apiClient.get<ProfessionalAppointmentStatsDTO>(endpoint);
        return data;
    },

    async getMyAppointments(
        params?: ProfessionalAppointmentsParams,
    ): Promise<ProfessionalAppointmentDTO[]> {
        const searchParams = new URLSearchParams();
        if (params?.status) searchParams.set('status', params.status);
        if (params?.dateFrom) searchParams.set('dateFrom', params.dateFrom);
        if (params?.dateTo) searchParams.set('dateTo', params.dateTo);
        const query = searchParams.toString();
        const endpoint = query
            ? `/professional/me/appointments?${query}`
            : '/professional/me/appointments';
        return apiClient.get<ProfessionalAppointmentDTO[]>(endpoint);
    },

    /**
     * GET /professional/me/appointments/upcoming
     * Próximos agendamentos a partir de hoje. limit opcional (default 5).
     */
    async getUpcoming(limit: number = 5): Promise<ProfessionalAppointmentDTO[]> {
        const endpoint = `/professional/me/appointments/upcoming?limit=${limit}`;
        const list = await apiClient.get<ProfessionalAppointmentDTO[]>(endpoint);
        return list;
    },

    /**
     * GET /professional/me/appointments/recent
     * Atendimentos recentes (para trás a partir de hoje). limit opcional (default 5).
     */
    async getRecent(limit: number = 5): Promise<ProfessionalAppointmentDTO[]> {
        const endpoint = `/professional/me/appointments/recent?limit=${limit}`;
        return apiClient.get<ProfessionalAppointmentDTO[]>(endpoint);
    },

    /**
     * GET /professional/me/appointments/:id
     * Detalhes de um agendamento (pode incluir contactStage, contactAvatarUrl quando o backend expor).
     */
    async getAppointmentById(id: string): Promise<ProfessionalAppointmentDTO> {
        const data = await apiClient.get<ProfessionalAppointmentDTO>(
            `/professional/me/appointments/${id}`,
        );
        return data;
    },

    /**
     * POST /professional/me/appointments/:id/cancel
     * Cancelar agendamento (status → cancelled).
     */
    async cancelAppointment(id: string): Promise<void> {
        await apiClient.post<void>(
            `/professional/me/appointments/${id}/cancel`,
            {},
        );
    },

    /**
     * POST /professional/me/appointments/:id/finalize
     * Finalizar atendimento (status → finalized). Uso exclusivo do presença (TODO).
     */
    async finalizeAppointment(id: string): Promise<void> {
        await apiClient.post<void>(
            `/professional/me/appointments/${id}/finalize`,
            {},
        );
    },

    /**
     * GET /professional/me/pending-client-reviews
     * Lista atendimentos finalizados em que o profissional ainda não enviou sinal (avaliações pendentes).
     */
    async getPendingClientReviews(): Promise<PendingClientReviewDTO[]> {
        return apiClient.get<PendingClientReviewDTO[]>(
            '/professional/me/pending-client-reviews',
        );
    },

    /**
     * POST /professional/me/appointments/:id/signal
     * Enviar sinal do profissional para o atendimento (ex.: avaliação).
     */
    async sendAppointmentSignal(id: string, body?: SubmitSignalBody): Promise<void> {
        await apiClient.post<void>(
            `/professional/me/appointments/${id}/signal`,
            body ?? {},
        );
    },

    /**
     * GET /professional/me/services
     * Lista serviços do profissional. includeInactive=true para incluir inativos.
     */
    async getMyServices(includeInactive?: boolean): Promise<ProfessionalServiceDTO[]> {
        const query = includeInactive ? '?includeInactive=true' : '';
        return apiClient.get<ProfessionalServiceDTO[]>(`/professional/me/services${query}`);
    },

    /**
     * POST /professional/me/services
     * Cria um novo serviço.
     */
    async createService(body: CreateServiceBody): Promise<ProfessionalServiceDTO> {
        return apiClient.post<ProfessionalServiceDTO>('/professional/me/services', body);
    },

    /**
     * PATCH /professional/me/services/:id
     * Atualização parcial (inclui isActive para toggle).
     */
    async updateService(
        id: string,
        body: Partial<UpdateServiceBody>,
    ): Promise<ProfessionalServiceDTO> {
        return apiClient.patch<ProfessionalServiceDTO>(`/professional/me/services/${id}`, body);
    },

    /**
     * DELETE /professional/me/services/:id
     * Soft delete (isActive: false). Em 409 Conflict o backend retorna mensagem (ex.: agendamentos futuros).
     * Erro lançado tem .status e .message (mensagem do backend quando disponível).
     */
    async deleteService(id: string): Promise<void> {
        await apiClient.delete<void>(`/professional/me/services/${id}`);
    },

    /**
     * GET /professional/me/slots
     * Horários disponíveis para um dia. date obrigatório (YYYY-MM-DD); serviceId opcional (duração do serviço).
     */
    async getMySlots(
        date: string,
        serviceId?: string,
    ): Promise<AvailableSlotsResponse> {
        const searchParams = new URLSearchParams();
        searchParams.set('date', date);
        if (serviceId) searchParams.set('serviceId', serviceId);
        const query = searchParams.toString();
        return apiClient.get<AvailableSlotsResponse>(
            `/professional/me/slots?${query}`,
        );
    },

    /**
     * GET /professional/me/availability
     * Lista janelas de disponibilidade do profissional (0–7 itens, ordenados por dayOfWeek).
     */
    async getMyAvailability(): Promise<AvailabilityResponse[]> {
        return apiClient.get<AvailabilityResponse[]>('/professional/me/availability');
    },

    /**
     * PUT /professional/me/availability
     * Upsert por dayOfWeek. Retorna array completo após o save.
     */
    async putMyAvailability(
        items: AvailabilityItemDto[],
    ): Promise<AvailabilityResponse[]> {
        return apiClient.put<AvailabilityResponse[]>('/professional/me/availability', {
            items,
        });
    },

    /**
     * GET /professional/me
     * Perfil do profissional.
     */
    async getMyProfile(): Promise<ProfessionalProfile> {
        return apiClient.get<ProfessionalProfile>('/professional/me');
    },

    /**
     * PATCH /professional/me
     * Atualização parcial do perfil.
     */
    async patchMyProfile(
        body: Partial<ProfessionalProfile>,
    ): Promise<ProfessionalProfile> {
        return apiClient.patch<ProfessionalProfile>('/professional/me', body);
    },

    /**
     * GET /professional/me/addresses
     * Lista endereços do profissional.
     */
    async getAddresses(): Promise<ProfessionalAddressDTO[]> {
        return apiClient.get<ProfessionalAddressDTO[]>('/professional/me/addresses');
    },

    /**
     * POST /professional/me/addresses
     * Cria um novo endereço.
     */
    async createAddress(body: CreateAddressBody): Promise<ProfessionalAddressDTO> {
        return apiClient.post<ProfessionalAddressDTO>('/professional/me/addresses', body);
    },

    /**
     * PATCH /professional/me/addresses/:id
     * Atualização parcial do endereço.
     */
    async patchAddress(
        id: string,
        body: Partial<CreateAddressBody>,
    ): Promise<ProfessionalAddressDTO> {
        return apiClient.patch<ProfessionalAddressDTO>(
            `/professional/me/addresses/${id}`,
            body,
        );
    },

    /**
     * DELETE /professional/me/addresses/:id
     * Exclui o endereço.
     */
    async deleteAddress(id: string): Promise<void> {
        await apiClient.delete<void>(`/professional/me/addresses/${id}`);
    },

    /**
     * POST /professional/me/appointments
     * Cria agendamento manual (contato + serviço + data/hora).
     * Integrar quando o backend expor o endpoint.
     */
    async createAppointment(
        body: CreateAppointmentBody,
    ): Promise<CreateAppointmentResponse> {
        return apiClient.post<CreateAppointmentResponse>(
            '/professional/me/appointments',
            body,
        );
    },
};
