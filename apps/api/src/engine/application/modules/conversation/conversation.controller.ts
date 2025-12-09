import { ConversationService } from '@/engine/application/services/conversation.service';
import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
import {
    BadRequestException,
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    InternalServerErrorException,
    Logger,
    NotFoundException,
    Param,
    Post,
} from '@nestjs/common';

export class WhatsAppMessageDTO {
    clientId!: string;
    message!: string;
}

export class WhatsAppResponseDTO {
    clientId!: string;
    response!: string;
    intent!: string;
    timestamp!: string;
}

@Controller('conversation')
export class ConversationController {
    private readonly logger = new Logger(ConversationController.name);

    constructor(
        private readonly conversationWorkflow: ConversationWorkflowService,
        private readonly conversationService: ConversationService,
    ) { }

    @Post('message')
    @HttpCode(HttpStatus.OK)
    async handleMessage(@Body() dto: WhatsAppMessageDTO): Promise<WhatsAppResponseDTO> {
        if (!dto.clientId || !dto.clientId.trim()) {
            throw new BadRequestException('clientId is required and cannot be empty');
        }

        if (!dto.message || !dto.message.trim()) {
            throw new BadRequestException('message is required and cannot be empty');
        }

        try {
            return await this.conversationWorkflow.processMessage(dto.clientId, dto.message);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            const errorStack = error instanceof Error ? error.stack : undefined;
            this.logger.error(
                `Error processing message for client ${dto.clientId}: ${errorMessage}`,
                errorStack,
            );

            if (
                error instanceof BadRequestException ||
                (error && typeof error === 'object' && 'status' in error)
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to process message');
        }
    }

    @Get()
    async getConversations() {
        return this.conversationService.getAllConversations();
    }

    @Get(':id')
    async getConversation(@Param('id') id: string) {
        const conversation = await this.conversationService.getConversation(id);
        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }
        return conversation;
    }

    @Get(':id/messages')
    async getMessages(@Param('id') id: string) {
        return this.conversationService.getMessages(id);
    }

    @Post(':id/toggle-auto-reply')
    async toggleAutoReply(@Param('id') id: string, @Body('enabled') enabled: boolean) {
        return this.conversationService.toggleAutoReply(id, enabled);
    }

    @Post(':id/message')
    async sendManualMessage(@Param('id') id: string, @Body('content') content: string) {
        if (!content?.trim()) {
            throw new BadRequestException('Content is required');
        }
        // Save the manual message
        return this.conversationService.addMessage(id, content, 'assistant');
        // TODO: Here we should also trigger the WhatsApp sending logic
    }
}
