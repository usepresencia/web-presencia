"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ConversationContextService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationContextService = void 0;
const assistant_profile_default_1 = require("../../domain/conversation/valueObjects/assistant.profile.default");
const common_1 = require("@nestjs/common");
let ConversationContextService = ConversationContextService_1 = class ConversationContextService {
    logger = new common_1.Logger(ConversationContextService_1.name);
    memory = new Map();
    cleanupInterval;
    EXPIRATION_MS = 30 * 60 * 1000;
    onModuleInit() {
        this.cleanupInterval = setInterval(() => {
            this.cleanupExpiredAppointments();
        }, 5 * 60 * 1000);
        this.logger.log('Context cleanup scheduled');
    }
    onModuleDestroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
    }
    cleanupExpiredAppointments() {
        const now = Date.now();
        let cleanedCount = 0;
        for (const [clientId, context] of this.memory.entries()) {
            if (context.pendingAppointment) {
                if (now - context.pendingAppointment.timestamp > this.EXPIRATION_MS) {
                    delete context.pendingAppointment;
                    cleanedCount++;
                }
            }
        }
        if (cleanedCount > 0) {
            this.logger.log(`Cleaned ${cleanedCount} expired pending appointments`);
        }
    }
    createContext(clientId, message, intent, profile) {
        if (!clientId?.trim()) {
            throw new Error('[ConversationContextService] clientId is required and cannot be empty');
        }
        if (!message?.trim()) {
            throw new Error('[ConversationContextService] message is required and cannot be empty');
        }
        const existing = this.memory.get(clientId);
        const history = existing?.history ?? [];
        const contextProfile = profile ?? existing?.profile ?? assistant_profile_default_1.DefaultAssistantProfile;
        const MAX_HISTORY_LENGTH = 20;
        const newMessage = {
            from: 'client',
            text: message,
            timestamp: new Date(),
        };
        const fullHistory = [...history, newMessage];
        const limitedHistory = fullHistory.slice(-MAX_HISTORY_LENGTH);
        const context = {
            clientId,
            message,
            intent,
            profile: contextProfile,
            history: limitedHistory,
            timestamp: new Date(),
        };
        this.memory.set(clientId, context);
        return context;
    }
    addAssistantMessage(clientId, text) {
        const ctx = this.memory.get(clientId);
        if (!ctx) {
            throw new Error(`[ConversationContextService] No context found for client: ${clientId}`);
        }
        const assistantMessage = {
            from: 'assistant',
            text,
            timestamp: new Date(),
        };
        ctx.history.push(assistantMessage);
    }
    getContext(clientId) {
        return this.memory.get(clientId);
    }
    clearContext(clientId) {
        return this.memory.delete(clientId);
    }
    clearAll() {
        this.memory.clear();
    }
    setPendingAppointment(clientId, pending) {
        const ctx = this.memory.get(clientId);
        if (ctx) {
            ctx.pendingAppointment = pending;
        }
        else {
            this.logger.debug(`Cannot set pending appointment: no context found for client ${clientId}`);
        }
    }
    getPendingAppointment(clientId) {
        const ctx = this.memory.get(clientId);
        if (!ctx) {
            this.logger.debug(`Cannot get pending appointment: no context found for client ${clientId}`);
        }
        return ctx?.pendingAppointment;
    }
    clearPendingAppointment(clientId) {
        const ctx = this.memory.get(clientId);
        if (ctx) {
            delete ctx.pendingAppointment;
        }
        else {
            this.logger.debug(`Cannot clear pending appointment: no context found for client ${clientId}`);
        }
    }
    forceCleanupExpiredAppointments() {
        this.cleanupExpiredAppointments();
    }
};
exports.ConversationContextService = ConversationContextService;
exports.ConversationContextService = ConversationContextService = ConversationContextService_1 = __decorate([
    (0, common_1.Injectable)()
], ConversationContextService);
//# sourceMappingURL=conversation.context.service.js.map