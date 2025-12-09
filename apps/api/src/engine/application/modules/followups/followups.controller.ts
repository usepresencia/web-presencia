import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';

@Controller('followups')
export class FollowUpsController {
    @Get()
    async list() {
        // Mock data - TODO: Integrate with actual follow-ups service
        const mockFollowUps = [
            {
                id: '1',
                title: 'Re Engagement',
                contactName: 'Camila Martins',
                date: new Date('2025-12-04T10:00:00').toISOString(),
                priority: 'low',
                status: 'pending',
                description: 'Desconto especial',
                createdAt: new Date().toISOString(),
            },
            {
                id: '2',
                title: 'Post Meeting',
                contactName: 'Ricardo Santos',
                date: new Date('2025-12-03T14:00:00').toISOString(),
                priority: 'medium',
                status: 'pending',
                description: 'Docs pendentes',
                createdAt: new Date().toISOString(),
            },
            {
                id: '3',
                title: 'Proposal Follow Up',
                contactName: 'Amanda Dias',
                date: new Date('2025-12-03T09:00:00').toISOString(),
                priority: 'medium',
                status: 'pending',
                description: 'Proposta mentoria',
                createdAt: new Date().toISOString(),
            },
            {
                id: '4',
                title: 'Check In',
                contactName: 'Bruno Costa',
                date: new Date('2025-12-02T11:00:00').toISOString(),
                priority: 'low',
                status: 'completed',
                description: 'Acompanhamento mensal',
                createdAt: new Date().toISOString(),
            },
            {
                id: '5',
                title: 'Retention Call',
                contactName: 'Patrícia Souza',
                date: new Date('2025-12-01T15:00:00').toISOString(),
                priority: 'high',
                status: 'cancelled',
                description: 'Ligação de retenção',
                createdAt: new Date().toISOString(),
            },
        ];

        return mockFollowUps;
    }

    @Get('upcoming')
    async getUpcoming(@Query('limit') limit: string = '5') {
        const mockFollowUps = [
            {
                id: '1',
                title: 're engagement',
                contactName: 'Camila Martins',
                date: new Date('2025-12-14').toISOString(),
                priority: 'low',
                createdAt: new Date().toISOString(),
            },
            {
                id: '2',
                title: 'post meeting',
                contactName: 'Ricardo Santos',
                date: new Date('2025-12-19').toISOString(),
                priority: 'medium',
                createdAt: new Date().toISOString(),
            },
            {
                id: '3',
                title: 'proposal follow up',
                contactName: 'Amanda Dias',
                date: new Date('2025-12-18').toISOString(),
                priority: 'medium',
                createdAt: new Date().toISOString(),
            },
            {
                id: '4',
                title: 'check in',
                contactName: 'Bruno Costa',
                date: new Date('2025-12-18').toISOString(),
                priority: 'low',
                createdAt: new Date().toISOString(),
            },
            {
                id: '5',
                title: 'retention call',
                contactName: 'Patrícia Souza',
                date: new Date('2025-12-18').toISOString(),
                priority: 'high',
                createdAt: new Date().toISOString(),
            },
        ];

        return mockFollowUps.slice(0, parseInt(limit));
    }

    @Get(':id')
    async get(@Param('id') id: string) {
        return { id, title: 'Follow-up', priority: 'medium' };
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
