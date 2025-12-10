import { Controller, Get } from '@nestjs/common';

@Controller('dashboard')
export class DashboardController {
    @Get('stats')
    getStats() {
        return {
            confirmed: 18,
            scheduled: 28,
            cancelled: 12,
            activeContacts: 24,
            pendingFollowUps: 16,
        };
    }
}
