import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';

@Controller('events')
export class EventsController {
    @Get()
    async list() {
        // Mock data - TODO: Integrate with calendar service
        const mockEvents = [
            {
                id: '1',
                title: 'Demo Produto',
                attendee: 'João Santos',
                date: new Date('2025-12-04T11:00:00').toISOString(),
                status: 'scheduled',
                createdAt: new Date().toISOString(),
            },
            {
                id: '2',
                title: 'Consultoria Operacional',
                attendee: 'Maria Silva',
                date: new Date('2025-12-04T09:00:00').toISOString(),
                status: 'scheduled',
                createdAt: new Date().toISOString(),
            },
            {
                id: '3',
                title: 'Sessão Mentoria',
                attendee: 'Vanessa Ribeiro',
                date: new Date('2025-12-03T16:30:00').toISOString(),
                status: 'scheduled',
                createdAt: new Date().toISOString(),
            },
            {
                id: '4',
                title: 'Dentista',
                attendee: 'Ana Costa',
                date: new Date('2025-11-29T09:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
            {
                id: '5',
                title: 'Sessão Coaching Executivo',
                attendee: 'Ana Costa',
                date: new Date('2025-10-26T09:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
        ];

        return mockEvents;
    }

    @Get('recent')
    async getRecent(@Query('limit') limit: string = '5') {
        const mockEvents = [
            {
                id: '1',
                title: 'Dentista',
                attendee: 'Ana Costa',
                date: new Date('2025-11-29T09:00:00').toISOString(),
                status: 'scheduled',
                createdAt: new Date().toISOString(),
            },
            {
                id: '2',
                title: 'Sessão Coaching Executivo',
                attendee: 'Ana Costa',
                date: new Date('2025-10-26T09:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
            {
                id: '3',
                title: 'Reunião Alinhamento',
                attendee: 'Pedro Oliveira',
                date: new Date('2025-10-26T11:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
            {
                id: '4',
                title: 'Demo Sistema',
                attendee: 'Carla Mendes',
                date: new Date('2025-10-26T02:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
            {
                id: '5',
                title: 'Workshop Produtividade',
                attendee: 'Lucas Ferreira',
                date: new Date('2025-10-25T09:00:00').toISOString(),
                status: 'confirmed',
                createdAt: new Date().toISOString(),
            },
        ];

        return mockEvents.slice(0, parseInt(limit));
    }

    @Get('chart')
    async getChartData(@Query('days') days: string = '7') {
        // Mock chart data for last 7 days
        const chartData = [
            { date: '2025-11-22', confirmed: 3, scheduled: 0, cancelled: 0 },
            { date: '2025-11-23', confirmed: 3, scheduled: 0, cancelled: 1 },
            { date: '2025-11-24', confirmed: 2, scheduled: 0, cancelled: 0 },
            { date: '2025-11-25', confirmed: 2, scheduled: 0, cancelled: 0 },
            { date: '2025-11-26', confirmed: 3, scheduled: 1, cancelled: 1 },
            { date: '2025-11-27', confirmed: 4, scheduled: 1, cancelled: 1 },
            { date: '2025-11-28', confirmed: 1, scheduled: 3, cancelled: 1 },
        ];

        return chartData.slice(-parseInt(days));
    }

    @Get(':id')
    async get(@Param('id') id: string) {
        return { id, title: 'Event', status: 'scheduled' };
    }

    @Post()
    async create(@Body() data: any) {
        return { id: '1', ...data, createdAt: new Date().toISOString() };
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: any) {
        return { id, ...data };
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        return { success: true };
    }
}
