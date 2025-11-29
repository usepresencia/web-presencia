import { PendingAppointment } from '@/engine/domain/appointment/pending-appointment.interface';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class DateExtractorService {
    private readonly logger = new Logger(DateExtractorService.name);

    extract(text: string, context?: PendingAppointment): Date | null {
        if (!text || text.trim().length === 0) {
            return null;
        }

        // Improved regex for time extraction
        // Matches: "14h", "14:00", "14h30", "às 14", "14 horas"
        const timeRegex = /(?:às\s+)?(\d{1,2})(?:[:h](\d{2}))?\s*(?:horas?)?/i;
        const match = text.match(timeRegex);

        if (!match) {
            return null;
        }

        const hours = parseInt(match[1], 10);
        const minutes = match[2] ? parseInt(match[2], 10) : 0;

        // Validate hours and minutes
        if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
            this.logger.warn(`Invalid time extracted: ${hours}:${minutes}`);
            return null;
        }

        // Use context date if available (from offered slots), otherwise today
        let baseDate = new Date();
        if (context && context.offeredSlots && context.offeredSlots.length > 0) {
            baseDate = new Date(context.offeredSlots[0].start);
        }

        const date = new Date(baseDate);
        date.setHours(hours, minutes, 0, 0);

        // RN-003: Validate against offered slots with minute-level tolerance
        // Avoid millisecond precision issues by comparing date components
        if (context && context.offeredSlots && context.offeredSlots.length > 0) {
            const matchesOffered = context.offeredSlots.some(slot => {
                const slotStart = new Date(slot.start);
                // Compare year, month, day, hour, and minute (ignore seconds/milliseconds)
                return (
                    slotStart.getFullYear() === date.getFullYear() &&
                    slotStart.getMonth() === date.getMonth() &&
                    slotStart.getDate() === date.getDate() &&
                    slotStart.getHours() === date.getHours() &&
                    slotStart.getMinutes() === date.getMinutes()
                );
            });

            if (!matchesOffered) {
                this.logger.warn(
                    `Extracted time ${hours}:${minutes.toString().padStart(2, '0')} not in offered slots`,
                );
                return null;
            }
        }

        return date;
    }
}
