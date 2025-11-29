"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var DateExtractorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DateExtractorService = void 0;
const common_1 = require("@nestjs/common");
let DateExtractorService = DateExtractorService_1 = class DateExtractorService {
    logger = new common_1.Logger(DateExtractorService_1.name);
    extract(text, context) {
        if (!text || text.trim().length === 0) {
            return null;
        }
        const timeRegex = /(?:às\s+)?(\d{1,2})(?:[:h](\d{2}))?\s*(?:horas?)?/i;
        const match = text.match(timeRegex);
        if (!match) {
            return null;
        }
        const hours = parseInt(match[1], 10);
        const minutes = match[2] ? parseInt(match[2], 10) : 0;
        if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
            this.logger.warn(`Invalid time extracted: ${hours}:${minutes}`);
            return null;
        }
        let baseDate = new Date();
        if (context && context.offeredSlots && context.offeredSlots.length > 0) {
            baseDate = new Date(context.offeredSlots[0].start);
        }
        const date = new Date(baseDate);
        date.setHours(hours, minutes, 0, 0);
        if (context && context.offeredSlots && context.offeredSlots.length > 0) {
            const matchesOffered = context.offeredSlots.some(slot => {
                const slotStart = new Date(slot.start);
                return (slotStart.getFullYear() === date.getFullYear() &&
                    slotStart.getMonth() === date.getMonth() &&
                    slotStart.getDate() === date.getDate() &&
                    slotStart.getHours() === date.getHours() &&
                    slotStart.getMinutes() === date.getMinutes());
            });
            if (!matchesOffered) {
                this.logger.warn(`Extracted time ${hours}:${minutes.toString().padStart(2, '0')} not in offered slots`);
                return null;
            }
        }
        return date;
    }
};
exports.DateExtractorService = DateExtractorService;
exports.DateExtractorService = DateExtractorService = DateExtractorService_1 = __decorate([
    (0, common_1.Injectable)()
], DateExtractorService);
//# sourceMappingURL=date-extractor.service.js.map