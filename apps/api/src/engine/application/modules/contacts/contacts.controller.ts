import { ConversationService } from '@/engine/application/services/conversation.service';
import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';

@Controller('contacts')
export class ContactsController {
    constructor(private readonly conversationService: ConversationService) {}

    @Get()
    async list() {
        const conversations = await this.conversationService.getAllConversations();

        // Convert conversations to contacts
        return conversations.map(conversation => ({
            id: conversation.id,
            name: conversation.contactName || conversation.clientId,
            email: `${conversation.clientId}@whatsapp.local`, // Placeholder email
            status: conversation.status === 'active' ? 'active' : 'inactive',
            lastActivity: conversation.lastMessageAt.toISOString(),
            createdAt: conversation.createdAt.toISOString(),
        }));
    }

    @Get('recent')
    async getRecent(@Query('limit') limit: string = '5') {
        const conversations = await this.conversationService.getAllConversations();

        // Sort by lastMessageAt descending and take the limit
        const sortedConversations = conversations
            .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime())
            .slice(0, parseInt(limit));

        // Convert conversations to contacts
        return sortedConversations.map(conversation => ({
            id: conversation.id,
            name: conversation.contactName || conversation.clientId,
            email: `${conversation.clientId}@whatsapp.local`, // Placeholder email
            status: conversation.status === 'active' ? 'active' : 'inactive',
            lastActivity: conversation.lastMessageAt.toISOString(),
            createdAt: conversation.createdAt.toISOString(),
        }));
    }

    @Get(':id')
    async get(@Param('id') id: string) {
        return { id, name: 'Contact', email: 'contact@example.com', status: 'active' };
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
