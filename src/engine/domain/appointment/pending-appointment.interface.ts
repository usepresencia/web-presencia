import { TimeSlot } from '@/engine/infrastructure/integration/calendar/calendar.provider.interface';

export interface PendingAppointment {
    serviceId?: string;
    offeredSlots: TimeSlot[];
    timestamp: number;
}
