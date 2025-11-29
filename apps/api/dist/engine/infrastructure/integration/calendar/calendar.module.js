"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CalendarInitializer_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CalendarModule = void 0;
const data_module_1 = require("../../data/data.module");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const calendar_service_1 = require("./calendar.service");
const google_calendar_provider_1 = require("./providers/google.calendar.provider");
const ios_calendar_provider_1 = require("./providers/ios.calendar.provider");
let CalendarInitializer = CalendarInitializer_1 = class CalendarInitializer {
    calendarService;
    googleProvider;
    iosProvider;
    logger = new common_1.Logger(CalendarInitializer_1.name);
    constructor(calendarService, googleProvider, iosProvider) {
        this.calendarService = calendarService;
        this.googleProvider = googleProvider;
        this.iosProvider = iosProvider;
    }
    onModuleInit() {
        this.calendarService.registerProvider(this.googleProvider);
        this.calendarService.registerProvider(this.iosProvider);
        this.logger.log('Calendar providers registered successfully');
    }
};
CalendarInitializer = CalendarInitializer_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [calendar_service_1.CalendarService,
        google_calendar_provider_1.GoogleCalendarProvider,
        ios_calendar_provider_1.IOSCalendarProvider])
], CalendarInitializer);
let CalendarModule = class CalendarModule {
};
exports.CalendarModule = CalendarModule;
exports.CalendarModule = CalendarModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule, data_module_1.DataModule],
        providers: [calendar_service_1.CalendarService, google_calendar_provider_1.GoogleCalendarProvider, ios_calendar_provider_1.IOSCalendarProvider, CalendarInitializer],
        exports: [calendar_service_1.CalendarService],
    })
], CalendarModule);
//# sourceMappingURL=calendar.module.js.map