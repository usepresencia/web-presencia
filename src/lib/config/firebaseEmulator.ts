/**
 * URLs base do Identity Toolkit / Secure Token. Apontam pro Firebase Auth Emulator
 * local quando FIREBASE_AUTH_EMULATOR_HOST está setado (ex.: dev com docker compose
 * do api-agendaflow), senão pro Google real — mesmo padrão que o Admin SDK usa
 * (auto-detecção via essa env var), replicado aqui porque essas chamadas são REST
 * diretas, não passam pelo Admin SDK.
 *
 * @module lib/config/firebaseEmulator
 * @author presencia.com.br
 */

const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;

export const FIREBASE_IDENTITY_BASE_URL = emulatorHost
    ? `http://${emulatorHost}/identitytoolkit.googleapis.com/v1`
    : 'https://identitytoolkit.googleapis.com/v1';

export const FIREBASE_TOKEN_BASE_URL = emulatorHost
    ? `http://${emulatorHost}/securetoken.googleapis.com/v1`
    : 'https://securetoken.googleapis.com/v1';
