import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
import {
    BadRequestException,
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    InternalServerErrorException,
    Logger,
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

    constructor(private readonly conversationWorkflow: ConversationWorkflowService) {}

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
}
