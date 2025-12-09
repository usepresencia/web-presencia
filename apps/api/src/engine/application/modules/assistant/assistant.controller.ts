import { AssistantProfileService } from '@/engine/application/services/assistant-profile.service';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    Post,
    Put,
} from '@nestjs/common';

@Controller('assistant')
export class AssistantController {
    constructor(private readonly assistantProfileService: AssistantProfileService) {}

    @Get('profile/default')
    async getDefaultProfile(): Promise<AssistantProfile> {
        return await this.assistantProfileService.getDefaultProfile();
    }

    @Put('profile/default')
    @HttpCode(HttpStatus.OK)
    async updateDefaultProfile(
        @Body() profile: Partial<AssistantProfile>,
    ): Promise<AssistantProfile> {
        return await this.assistantProfileService.updateDefaultProfile(profile);
    }

    @Get('profiles')
    async getAllProfiles(): Promise<Array<{ id: string; name: string; isDefault: boolean }>> {
        return await this.assistantProfileService.getAllProfiles();
    }

    @Get('profile/:id')
    async getProfile(@Param('id') id: string): Promise<AssistantProfile> {
        const profile = await this.assistantProfileService.getProfile(id);
        if (!profile) {
            throw new NotFoundException(`Profile with id ${id} not found`);
        }
        return profile;
    }

    @Post('profile')
    @HttpCode(HttpStatus.CREATED)
    async createProfile(
        @Body('id') id: string,
        @Body('profile') profile: AssistantProfile,
    ): Promise<AssistantProfile> {
        return await this.assistantProfileService.createProfile(id, profile);
    }

    @Put('profile/:id')
    @HttpCode(HttpStatus.OK)
    async updateProfile(
        @Param('id') id: string,
        @Body() profile: Partial<AssistantProfile>,
    ): Promise<AssistantProfile> {
        return await this.assistantProfileService.updateProfile(id, profile);
    }

    @Delete('profile/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async deleteProfile(@Param('id') id: string): Promise<void> {
        await this.assistantProfileService.deleteProfile(id);
    }

    @Post('profile/:id/set-default')
    @HttpCode(HttpStatus.OK)
    async setDefaultProfile(@Param('id') id: string): Promise<{ success: boolean }> {
        await this.assistantProfileService.setDefaultProfile(id);
        return { success: true };
    }
}

