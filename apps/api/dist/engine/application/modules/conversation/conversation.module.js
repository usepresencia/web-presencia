"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationModule = void 0;
const conversation_controller_1 = require("./conversation.controller");
const intent_module_1 = require("../intent/intent.module");
const appointment_service_1 = require("../../services/appointment.service");
const catalog_preprocessor_service_1 = require("../../services/catalog.preprocessor.service");
const conversation_context_service_1 = require("../../services/conversation.context.service");
const conversation_workflow_service_1 = require("../../services/conversation.workflow.service");
const date_extractor_service_1 = require("../../services/date-extractor.service");
const image_comparison_service_1 = require("../../services/image.comparison.service");
const prompt_builder_service_1 = require("../../services/prompt.builder.service");
const response_generator_service_1 = require("../../services/response.generator.service");
const data_module_1 = require("../../../infrastructure/data/data.module");
const calendar_module_1 = require("../../../infrastructure/integration/calendar/calendar.module");
const openai_client_1 = require("../../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
let ConversationModule = class ConversationModule {
};
exports.ConversationModule = ConversationModule;
exports.ConversationModule = ConversationModule = __decorate([
    (0, common_1.Module)({
        imports: [intent_module_1.IntentModule, calendar_module_1.CalendarModule, data_module_1.DataModule],
        controllers: [conversation_controller_1.ConversationController],
        providers: [
            openai_client_1.OpenAIClient,
            prompt_builder_service_1.PromptBuilderService,
            response_generator_service_1.ResponseGeneratorService,
            conversation_context_service_1.ConversationContextService,
            conversation_workflow_service_1.ConversationWorkflowService,
            date_extractor_service_1.DateExtractorService,
            appointment_service_1.AppointmentService,
            catalog_preprocessor_service_1.CatalogPreprocessorService,
            image_comparison_service_1.ImageComparisonService,
        ],
        exports: [
            conversation_context_service_1.ConversationContextService,
            response_generator_service_1.ResponseGeneratorService,
            conversation_workflow_service_1.ConversationWorkflowService,
            openai_client_1.OpenAIClient,
            image_comparison_service_1.ImageComparisonService,
        ],
    })
], ConversationModule);
//# sourceMappingURL=conversation.module.js.map