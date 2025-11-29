import { BusinessConfig } from '@/engine/domain/business/business-config.entity';
import { Schedule } from '@/engine/domain/schedule/schedule.entity';
import { Service } from '@/engine/domain/service/service.entity';
import { OnModuleInit } from '@nestjs/common';
export declare class DataLoaderService implements OnModuleInit {
    private readonly logger;
    private readonly dataPath;
    private services;
    private schedules;
    private businessConfig;
    onModuleInit(): void;
    reload(): void;
    private loadAllData;
    private loadServices;
    private loadSchedules;
    private loadBusinessConfig;
    private getDefaultBusinessConfig;
    getServices(): Service[];
    getActiveServices(): Service[];
    getServiceById(id: string): Service | undefined;
    getSchedule(): Schedule[];
    getScheduleByDay(dayOfWeek: number): Schedule | undefined;
    getBusinessConfig(): BusinessConfig;
    saveServices(services: Service[]): void;
}
