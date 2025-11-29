import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

export class DetectIntentDTO {
    message!: string;
}

export class IntentResponseDTO {
    message!: string;
    intent!: Intent;
    timestamp!: string;
}

@Controller('intent')
export class IntentController {
    constructor(private readonly intentInterpreterService: IntentInterpreterService) {}

    @Post('detect')
    @HttpCode(HttpStatus.OK)
    async detectIntent(@Body() dto: DetectIntentDTO): Promise<IntentResponseDTO> {
        if (!dto.message || dto.message.trim().length === 0) {
            throw new BadRequestException('message is required and cannot be empty');
        }

        const intent = await this.intentInterpreterService.interpret(dto.message.trim());

        return {
            message: dto.message,
            intent: intent,
            timestamp: new Date().toISOString(),
        };
    }
}
