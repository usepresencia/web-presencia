import { BusinessConfig } from '@/engine/domain/business/business-config.entity';
import { Schedule } from '@/engine/domain/schedule/schedule.entity';
import { Service } from '@/engine/domain/service/service.entity';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DataLoaderService implements OnModuleInit {
    private readonly logger = new Logger(DataLoaderService.name);
    private readonly dataPath = path.join(process.cwd(), 'src', 'engine', 'data');

    private services: Service[] = [];
    private schedules: Schedule[] = [];
    private businessConfig: BusinessConfig | null = null;

    onModuleInit() {
        this.loadAllData();
    }

    reload() {
        this.logger.log('Reloading data from JSON files...');
        this.loadAllData();
    }

    private loadAllData() {
        this.loadServices();
        this.loadSchedules();
        this.loadBusinessConfig();
    }

    private loadServices() {
        try {
            const filePath = path.join(this.dataPath, 'services.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                this.services = JSON.parse(data);
                this.logger.log(`Loaded ${this.services.length} services.`);
            } else {
                this.logger.warn(`services.json not found at ${filePath}. Using empty list.`);
                this.services = [];
            }
        } catch (error) {
            this.logger.error('Failed to load services.json', error);
            this.services = [];
        }
    }

    private loadSchedules() {
        try {
            const filePath = path.join(this.dataPath, 'business-hours.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                const parsed = JSON.parse(data);
                // RN-001: business-hours.json has structure { "schedule": [...] }
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
                this.schedules = parsed.schedule || [];
                this.logger.log(`Loaded schedules for ${this.schedules.length} days.`);
            } else {
                this.logger.warn(`business-hours.json not found at ${filePath}. Using empty list.`);
                this.schedules = [];
            }
        } catch (error) {
            this.logger.error('Failed to load business-hours.json', error);
            this.schedules = [];
        }
    }

    private loadBusinessConfig() {
        try {
            const filePath = path.join(this.dataPath, 'business-config.json');
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                this.businessConfig = JSON.parse(data);
                this.logger.log('Loaded business config.');
            } else {
                this.logger.warn(`business-config.json not found at ${filePath}. Using defaults.`);
                this.businessConfig = this.getDefaultBusinessConfig();
            }
        } catch (error) {
            this.logger.error('Failed to load business-config.json', error);
            this.businessConfig = this.getDefaultBusinessConfig();
        }
    }

    private getDefaultBusinessConfig(): BusinessConfig {
        return {
            timezone: 'America/Sao_Paulo',
            slotInterval: 30,
            defaultServiceDuration: 60,
            currency: 'BRL',
        };
    }

    // Public Getters

    getServices(): Service[] {
        return this.services;
    }

    getActiveServices(): Service[] {
        return this.services.filter(s => s.isActive);
    }

    getServiceById(id: string): Service | undefined {
        return this.services.find(s => s.id === id);
    }

    getSchedule(): Schedule[] {
        return this.schedules;
    }

    getScheduleByDay(dayOfWeek: number): Schedule | undefined {
        return this.schedules.find(s => s.dayOfWeek === dayOfWeek);
    }

    getBusinessConfig(): BusinessConfig {
        return this.businessConfig || this.getDefaultBusinessConfig();
    }

    saveServices(services: Service[]): void {
        try {
            const filePath = path.join(this.dataPath, 'services.json');
            fs.writeFileSync(filePath, JSON.stringify(services, null, 2));
            this.services = services;
            this.logger.log(`Saved ${services.length} services to services.json`);
        } catch (error) {
            this.logger.error('Failed to save services.json', error);
            throw error;
        }
    }
}
