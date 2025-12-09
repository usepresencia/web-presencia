import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { DefaultAssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile.default';

@Injectable()
export class AssistantProfileService implements OnModuleInit {
    private readonly logger = new Logger(AssistantProfileService.name);
    private readonly dataDir = path.resolve(process.cwd(), 'data');
    private readonly profilesFile = path.join(this.dataDir, 'assistant-profiles.json');
    private profiles: Map<string, AssistantProfile> = new Map(); // profileId -> Profile
    private defaultProfileId = 'default';

    onModuleInit() {
        this.ensureDataDir();
        this.loadProfiles();
    }

    private ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    private loadProfiles() {
        try {
            if (fs.existsSync(this.profilesFile)) {
                const data = JSON.parse(fs.readFileSync(this.profilesFile, 'utf-8'));
                if (data.profiles && Array.isArray(data.profiles)) {
                    data.profiles.forEach((p: { id: string; profile: AssistantProfile }) => {
                        this.profiles.set(p.id, p.profile);
                    });
                }
                if (data.defaultProfileId) {
                    this.defaultProfileId = data.defaultProfileId;
                }
                this.logger.log(`Loaded ${this.profiles.size} assistant profile(s)`);
            } else {
                // Criar perfil padrão se não existir
                this.profiles.set(this.defaultProfileId, DefaultAssistantProfile);
                this.saveProfiles();
                this.logger.log('Created default assistant profile');
            }
        } catch (error) {
            this.logger.error('Failed to load assistant profiles', error);
            // Fallback para perfil padrão
            this.profiles.set(this.defaultProfileId, DefaultAssistantProfile);
        }
    }

    private saveProfiles() {
        try {
            const profilesArray = Array.from(this.profiles.entries()).map(([id, profile]) => ({
                id,
                profile,
            }));
            const data = {
                profiles: profilesArray,
                defaultProfileId: this.defaultProfileId,
            };
            fs.writeFileSync(this.profilesFile, JSON.stringify(data, null, 2));
        } catch (error) {
            this.logger.error('Failed to save assistant profiles', error);
        }
    }

    async getDefaultProfile(): Promise<AssistantProfile> {
        const profile = this.profiles.get(this.defaultProfileId);
        if (!profile) {
            this.logger.warn('Default profile not found, using DefaultAssistantProfile');
            return DefaultAssistantProfile;
        }
        return profile;
    }

    async getProfile(profileId: string): Promise<AssistantProfile | null> {
        return this.profiles.get(profileId) || null;
    }

    async getAllProfiles(): Promise<Array<{ id: string; name: string; isDefault: boolean }>> {
        return Array.from(this.profiles.entries()).map(([id, profile]) => ({
            id,
            name: profile.name,
            isDefault: id === this.defaultProfileId,
        }));
    }

    async updateDefaultProfile(profile: Partial<AssistantProfile>): Promise<AssistantProfile> {
        const currentProfile = await this.getDefaultProfile();
        const updatedProfile: AssistantProfile = {
            ...currentProfile,
            ...profile,
            // Garantir que arrays e objetos aninhados sejam mesclados corretamente
            linguisticTraits: {
                ...currentProfile.linguisticTraits,
                ...(profile.linguisticTraits || {}),
            },
            toneAdjustmentsByIntent: {
                ...currentProfile.toneAdjustmentsByIntent,
                ...(profile.toneAdjustmentsByIntent || {}),
            },
            intentModes: {
                ...currentProfile.intentModes,
                ...(profile.intentModes || {}),
            },
            avoid: profile.avoid || currentProfile.avoid,
            principles: profile.principles || currentProfile.principles,
        };

        this.profiles.set(this.defaultProfileId, updatedProfile);
        this.saveProfiles();
        this.logger.log('Default assistant profile updated');

        return updatedProfile;
    }

    async createProfile(profileId: string, profile: AssistantProfile): Promise<AssistantProfile> {
        if (this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} already exists`);
        }

        this.profiles.set(profileId, profile);
        this.saveProfiles();
        this.logger.log(`Created assistant profile: ${profileId}`);

        return profile;
    }

    async updateProfile(profileId: string, profile: Partial<AssistantProfile>): Promise<AssistantProfile> {
        const currentProfile = this.profiles.get(profileId);
        if (!currentProfile) {
            throw new Error(`Profile with id ${profileId} not found`);
        }

        const updatedProfile: AssistantProfile = {
            ...currentProfile,
            ...profile,
            linguisticTraits: {
                ...currentProfile.linguisticTraits,
                ...(profile.linguisticTraits || {}),
            },
            toneAdjustmentsByIntent: {
                ...currentProfile.toneAdjustmentsByIntent,
                ...(profile.toneAdjustmentsByIntent || {}),
            },
            intentModes: {
                ...currentProfile.intentModes,
                ...(profile.intentModes || {}),
            },
            avoid: profile.avoid || currentProfile.avoid,
            principles: profile.principles || currentProfile.principles,
        };

        this.profiles.set(profileId, updatedProfile);
        this.saveProfiles();
        this.logger.log(`Updated assistant profile: ${profileId}`);

        return updatedProfile;
    }

    async deleteProfile(profileId: string): Promise<void> {
        if (profileId === this.defaultProfileId) {
            throw new Error('Cannot delete default profile');
        }

        if (!this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} not found`);
        }

        this.profiles.delete(profileId);
        this.saveProfiles();
        this.logger.log(`Deleted assistant profile: ${profileId}`);
    }

    async setDefaultProfile(profileId: string): Promise<void> {
        if (!this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} not found`);
        }

        this.defaultProfileId = profileId;
        this.saveProfiles();
        this.logger.log(`Set default profile to: ${profileId}`);
    }
}

