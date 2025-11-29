"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var DataLoaderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataLoaderService = void 0;
const common_1 = require("@nestjs/common");
const fs = require("fs");
const path = require("path");
let DataLoaderService = DataLoaderService_1 = class DataLoaderService {
    logger = new common_1.Logger(DataLoaderService_1.name);
    dataPath = path.join(process.cwd(), 'src', 'engine', 'data');
    services = [];
    schedules = [];
    businessConfig = null;
    onModuleInit() {
        this.loadAllData();
    }
    reload() {
        this.logger.log('Reloading data from JSON files...');
        this.loadAllData();
    }
    loadAllData() {
        this.loadServices();
        this.loadSchedules();
        this.loadBusinessConfig();
    }
    loadServices() {
        try {
            const filePath = path.join(this.dataPath, 'services.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                this.services = JSON.parse(data);
                this.logger.log(`Loaded ${this.services.length} services.`);
            }
            else {
                this.logger.warn(`services.json not found at ${filePath}. Using empty list.`);
                this.services = [];
            }
        }
        catch (error) {
            this.logger.error('Failed to load services.json', error);
            this.services = [];
        }
    }
    loadSchedules() {
        try {
            const filePath = path.join(this.dataPath, 'business-hours.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                const parsed = JSON.parse(data);
                this.schedules = parsed.schedule || [];
                this.logger.log(`Loaded schedules for ${this.schedules.length} days.`);
            }
            else {
                this.logger.warn(`business-hours.json not found at ${filePath}. Using empty list.`);
                this.schedules = [];
            }
        }
        catch (error) {
            this.logger.error('Failed to load business-hours.json', error);
            this.schedules = [];
        }
    }
    loadBusinessConfig() {
        try {
            const filePath = path.join(this.dataPath, 'business-config.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                this.businessConfig = JSON.parse(data);
                this.logger.log('Loaded business config.');
            }
            else {
                this.logger.warn(`business-config.json not found at ${filePath}. Using defaults.`);
                this.businessConfig = this.getDefaultBusinessConfig();
            }
        }
        catch (error) {
            this.logger.error('Failed to load business-config.json', error);
            this.businessConfig = this.getDefaultBusinessConfig();
        }
    }
    getDefaultBusinessConfig() {
        return {
            timezone: 'America/Sao_Paulo',
            slotInterval: 30,
            defaultServiceDuration: 60,
            currency: 'BRL',
        };
    }
    getServices() {
        return this.services;
    }
    getActiveServices() {
        return this.services.filter(s => s.isActive);
    }
    getServiceById(id) {
        return this.services.find(s => s.id === id);
    }
    getSchedule() {
        return this.schedules;
    }
    getScheduleByDay(dayOfWeek) {
        return this.schedules.find(s => s.dayOfWeek === dayOfWeek);
    }
    getBusinessConfig() {
        return this.businessConfig || this.getDefaultBusinessConfig();
    }
    saveServices(services) {
        try {
            const filePath = path.join(this.dataPath, 'services.json');
            fs.writeFileSync(filePath, JSON.stringify(services, null, 2));
            this.services = services;
            this.logger.log(`Saved ${services.length} services to services.json`);
        }
        catch (error) {
            this.logger.error('Failed to save services.json', error);
            throw error;
        }
    }
};
exports.DataLoaderService = DataLoaderService;
exports.DataLoaderService = DataLoaderService = DataLoaderService_1 = __decorate([
    (0, common_1.Injectable)()
], DataLoaderService);
//# sourceMappingURL=data-loader.service.js.map