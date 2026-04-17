/**
 * Client para configurações públicas da aplicação.
 *
 * @module api-client/public-config
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export interface PublicConfigResponse {
    meta: {
        appId: string;
        configId: string;
    };
}

export const publicConfigApi = {
    async getConfig(): Promise<PublicConfigResponse> {
        return apiClient.get<PublicConfigResponse>('/config/public');
    },
};
