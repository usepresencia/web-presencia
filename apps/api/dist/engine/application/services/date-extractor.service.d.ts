import { PendingAppointment } from '@/engine/domain/appointment/pending-appointment.interface';
export declare class DateExtractorService {
    private readonly logger;
    extract(text: string, context?: PendingAppointment): Date | null;
}
