/**
 * Reexporta todos os clientes e tipos da API.
 *
 * @module api-client
 * @author agendaflow.com.br
 */
export { assistantApi } from './assistant';
export type { AssistantProfileDTO, AssistantProfileListItem } from './assistant';
export { authApi } from './auth';
export { apiClient } from './client';
export { conversationApi } from './conversation';
export type {
    ConversationDTO,
    ConversationDetail,
    ConversationListItem,
    MessageDTO,
    SendMessageResponse,
    ToggleAutoReplyResponse,
} from './conversation';
export { googleCalendarApi } from './google-calendar';
export type {
    GoogleCalendarAuthUrlResponse,
    GoogleCalendarConnection,
    GoogleCalendarConnectionsResponse,
} from './google-calendar';
export { presenciaApi } from './presencia';
export type { PresenciaMetricsDTO, PresenciaMetricsParams } from './presencia';
export { professionalApi } from './professional';
export type {
    AppointmentStatus,
    AvailabilityItemDto,
    AvailabilityResponse,
    AvailableSlotsResponse,
    CreateAddressBody,
    CreateAppointmentBody,
    CreateAppointmentResponse,
    CreateServiceBody,
    PendingClientReviewDTO,
    ProfessionalAddressDTO,
    ProfessionalAppointmentDTO,
    ProfessionalAppointmentStatsDTO,
    ProfessionalAppointmentStatsItemDto,
    ProfessionalAppointmentsParams,
    ProfessionalProfile,
    ProfessionalServiceDTO,
    ProfessionalSignalType,
    UpdateServiceBody,
} from './professional';
export {
    createProfessionalContact,
    deleteProfessionalContact,
    getProfessionalContacts,
    patchProfessionalContact,
    professionalContactsApi,
} from './professional-contacts';
export type {
    CreateContactDto,
    ProfessionalContactDTO,
    ProfessionalContactPatchBody,
    ProfessionalContactStage,
    ProfessionalContactsListParams,
} from './professional-contacts';
export { statsApi } from './stats';
export type {
    AutomationActivityEventDTO,
    DashboardStatsDTO,
    StatsWithAutomationActivityDTO,
} from './stats';
export { whatsappApi } from './whatsapp';
export type {
    PatchWhatsAppConnectionBody,
    PostWhatsAppConnectionBody,
    WhatsAppConnectionListItem,
    WhatsAppConnectionStatus,
    WhatsAppConnectionType,
    WhatsAppConnectionsResponse,
} from './whatsapp';
