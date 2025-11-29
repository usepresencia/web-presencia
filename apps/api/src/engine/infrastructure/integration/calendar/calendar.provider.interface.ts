export interface CalendarEvent {
    id: string;
    title: string;
    startTime: Date;
    endTime: Date;
    description?: string;
    location?: string;
    provider?: string;
}

export interface TimeSlot {
    start: Date;
    end: Date;
}

export interface CalendarProvider {
    name: string;
    getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]>;

    createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>;

    updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;

    deleteEvent(eventId: string): Promise<void>;

    isAvailable(): Promise<boolean>;

    canCreateEvents(): boolean;
}
