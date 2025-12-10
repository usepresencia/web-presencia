import { ConversationService } from '@/engine/application/services/conversation.service';
import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';

@Controller('contacts')
export class ContactsController {
    constructor(private readonly conversationService: ConversationService) {}

    @Get()
    async list() {
        const conversations = await this.conversationService.getAllConversations();

        return conversations.map(conversation => ({
            id: conversation.id,
            name: conversation.contactName || conversation.clientId,
            email: `${conversation.clientId}@whatsapp.local`,
            lastActivity: conversation.lastMessageAt.toISOString(),
            createdAt: conversation.createdAt.toISOString(),
        }));
    }

    @Get('recent')
    async getRecent(@Query('limit') limit: string = '5') {
        const conversations = await this.conversationService.getAllConversations();

        const sortedConversations = conversations
            .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime())
            .slice(0, parseInt(limit));

        return sortedConversations.map(conversation => ({
            id: conversation.id,
            name: conversation.contactName || conversation.clientId,
            email: `${conversation.clientId}@whatsapp.local`,
            status: conversation.status === 'active' ? 'active' : 'inactive',
            lastActivity: conversation.lastMessageAt.toISOString(),
            createdAt: conversation.createdAt.toISOString(),
        }));
    }

    @Get(':id')
    get(@Param('id') id: string) {
        return { id, name: 'Contact', email: 'contact@example.com', status: 'active' };
    }

    @Post()
    create(@Body() data: Record<string, unknown>) {
        return { id: '1', ...data, createdAt: new Date().toISOString() };
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() data: Record<string, unknown>) {
        return { id, ...data };
    }

    @Delete(':id')
    delete() {
        return { success: true };
    }
}
