import { Controller, Get } from '@nestjs/common';

@Controller('dashboard')
export class DashboardController {
    @Get('stats')
    async getStats() {
        // Mock data - você pode substituir por dados reais do banco
        return {
            confirmed: 18,
            scheduled: 28,
            cancelled: 12,
            activeContacts: 24,
            pendingFollowUps: 16,
        };
    }
}
