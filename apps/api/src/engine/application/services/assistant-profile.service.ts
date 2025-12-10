import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { DefaultAssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile.default';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AssistantProfileService implements OnModuleInit {
    private readonly logger = new Logger(AssistantProfileService.name);
    private readonly dataDir = path.resolve(process.cwd(), 'data');
    private readonly profilesFile = path.join(this.dataDir, 'assistant-profiles.json');
    private profiles: Map<string, AssistantProfile> = new Map();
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
                const fileContent = fs.readFileSync(this.profilesFile, 'utf-8');
                const data = JSON.parse(fileContent) as {
                    profiles?: Array<{ id: string; profile: AssistantProfile }>;
                    defaultProfileId?: string;
                };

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
                this.profiles.set(this.defaultProfileId, DefaultAssistantProfile);
                this.saveProfiles();
                this.logger.log('Created default assistant profile');
            }
        } catch (error) {
            this.logger.error('Failed to load assistant profiles', error);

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

    getDefaultProfile(): Promise<AssistantProfile> {
        const profile = this.profiles.get(this.defaultProfileId);
        if (!profile) {
            this.logger.warn('Default profile not found, using DefaultAssistantProfile');
            return Promise.resolve(DefaultAssistantProfile);
        }
        return Promise.resolve(profile);
    }

    getProfile(profileId: string): Promise<AssistantProfile | null> {
        return Promise.resolve(this.profiles.get(profileId) || null);
    }

    getAllProfiles(): Promise<Array<{ id: string; name: string; isDefault: boolean }>> {
        return Promise.resolve(
            Array.from(this.profiles.entries()).map(([id, profile]) => ({
                id,
                name: profile.name,
                isDefault: id === this.defaultProfileId,
            })),
        );
    }

    async updateDefaultProfile(profile: Partial<AssistantProfile>): Promise<AssistantProfile> {
        const currentProfile = await this.getDefaultProfile();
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

        this.profiles.set(this.defaultProfileId, updatedProfile);
        this.saveProfiles();
        this.logger.log('Default assistant profile updated');

        return updatedProfile;
    }

    createProfile(profileId: string, profile: AssistantProfile): Promise<AssistantProfile> {
        if (this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} already exists`);
        }

        this.profiles.set(profileId, profile);
        this.saveProfiles();
        this.logger.log(`Created assistant profile: ${profileId}`);

        return Promise.resolve(profile);
    }

    updateProfile(
        profileId: string,
        profile: Partial<AssistantProfile>,
    ): Promise<AssistantProfile> {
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

        return Promise.resolve(updatedProfile);
    }

    deleteProfile(profileId: string): Promise<void> {
        if (profileId === this.defaultProfileId) {
            throw new Error('Cannot delete default profile');
        }

        if (!this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} not found`);
        }

        this.profiles.delete(profileId);
        this.saveProfiles();
        this.logger.log(`Deleted assistant profile: ${profileId}`);
        return Promise.resolve();
    }

    setDefaultProfile(profileId: string): Promise<void> {
        if (!this.profiles.has(profileId)) {
            throw new Error(`Profile with id ${profileId} not found`);
        }

        this.defaultProfileId = profileId;
        this.saveProfiles();
        this.logger.log(`Set default profile to: ${profileId}`);
        return Promise.resolve();
    }
}
