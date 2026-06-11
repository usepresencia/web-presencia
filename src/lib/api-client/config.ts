/**
 * Configuração da URL base da API (re-export de env).
 *
 * @module config
 * @author agendaflow.com.br
 */

import { getApiBaseUrl } from '@/lib/config/env.client';

export const getBaseURL = getApiBaseUrl;
