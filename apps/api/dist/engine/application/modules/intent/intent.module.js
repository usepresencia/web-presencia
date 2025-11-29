"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntentModule = void 0;
const common_1 = require("@nestjs/common");
const ai_intent_strategy_1 = require("./ai.intent.strategy");
const intent_controller_1 = require("./intent.controller");
const intent_interpreter_service_1 = require("./intent.interpreter.service");
const cancel_strategy_1 = require("./strategies/cancel.strategy");
const confirmation_strategy_1 = require("./strategies/confirmation.strategy");
const follow_up_strategy_1 = require("./strategies/follow.up.strategy");
const greeting_strategy_1 = require("./strategies/greeting.strategy");
const info_strategy_1 = require("./strategies/info.strategy");
const post_sale_strategy_1 = require("./strategies/post.sale.strategy");
const pre_attendance_strategy_1 = require("./strategies/pre.attendance.strategy");
const reactivation_strategy_1 = require("./strategies/reactivation.strategy");
const recurrence_strategy_1 = require("./strategies/recurrence.strategy");
const reschedule_strategy_1 = require("./strategies/reschedule.strategy");
const small_talk_strategy_1 = require("./strategies/small.talk.strategy");
const unknown_strategy_1 = require("./strategies/unknown.strategy");
const ai_service_1 = require("../../services/ai.service");
const openai_client_1 = require("../../../infrastructure/llm/openai.client");
let IntentModule = class IntentModule {
};
exports.IntentModule = IntentModule;
exports.IntentModule = IntentModule = __decorate([
    (0, common_1.Module)({
        controllers: [intent_controller_1.IntentController],
        providers: [
            openai_client_1.OpenAIClient,
            ai_service_1.AIService,
            ai_intent_strategy_1.AIIntentStrategy,
            {
                provide: 'INTENT_STRATEGIES',
                useFactory: (aiStrategy) => [
                    new greeting_strategy_1.GreetingStrategy(),
                    new confirmation_strategy_1.ConfirmationStrategy(),
                    new reschedule_strategy_1.RescheduleStrategy(),
                    new cancel_strategy_1.CancelStrategy(),
                    new pre_attendance_strategy_1.PreAttendanceStrategy(),
                    new info_strategy_1.InfoStrategy(),
                    new follow_up_strategy_1.FollowUpStrategy(),
                    new recurrence_strategy_1.RecurrenceStrategy(),
                    new post_sale_strategy_1.PostSaleStrategy(),
                    new reactivation_strategy_1.ReactivationStrategy(),
                    new small_talk_strategy_1.SmallTalkStrategy(),
                    aiStrategy,
                    new unknown_strategy_1.UnknownStrategy(),
                ],
                inject: [ai_intent_strategy_1.AIIntentStrategy],
            },
            {
                provide: intent_interpreter_service_1.IntentInterpreterService,
                useFactory: (strategies) => new intent_interpreter_service_1.IntentInterpreterService(strategies),
                inject: ['INTENT_STRATEGIES'],
            },
        ],
        exports: [intent_interpreter_service_1.IntentInterpreterService],
    })
], IntentModule);
//# sourceMappingURL=intent.module.js.map