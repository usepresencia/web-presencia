export interface EventDTO {
    id: string;
    title: string;
    attendee: string;
    date: string;
    status: 'confirmed' | 'scheduled' | 'cancelled';
    createdAt: string;
}

export interface ContactDTO {
    id: string;
    name: string;
    email: string;
    status: 'active' | 'inactive';
    lastActivity: string;
    createdAt: string;
}

export interface FollowUpDTO {
    id: string;
    title: string;
    contactName: string;
    date: string;
    priority: 'low' | 'medium' | 'high';
    status?: 'pending' | 'completed' | 'cancelled';
    description?: string;
    createdAt: string;
}

export interface DashboardStatsDTO {
    confirmed: number;
    scheduled: number;
    cancelled: number;
    activeContacts: number;
    pendingFollowUps: number;
}

export interface EventsChartDataDTO {
    date: string;
    confirmed: number;
    scheduled: number;
    cancelled: number;
}
