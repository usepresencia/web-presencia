export interface Schedule {
    dayOfWeek: number;
    dayName: string;
    isAvailable: boolean;
    startTime: string | null;
    endTime: string | null;
    breakStart: string | null;
    breakEnd: string | null;
}
