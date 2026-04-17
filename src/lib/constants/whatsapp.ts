/**
 * Constantes de WhatsApp e Meta SDK
 *
 * @module whatsapp
 * @author agendaflow.com.br
 */

/**
 * Eventos de conclusão do Embedded Signup da Meta
 */
export const WHATSAPP_EMBEDDED_SIGNUP_EVENTS = {
    // Fluxo padrão de signup
    FINISH: 'FINISH',
    // Fluxo CoEx (Commerce & Experience)
    FINISH_COEX: 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
} as const;

/**
 * Tipo de mensagem do Embedded Signup
 */
export const WHATSAPP_EMBEDDED_SIGNUP_MESSAGE_TYPE = 'WA_EMBEDDED_SIGNUP' as const;

/**
 * ID do script do SDK do Facebook
 */
export const FACEBOOK_SDK_SCRIPT_ID = 'facebook-jssdk' as const;

/**
 * Domínio de origem seguro do Meta SDK (postMessage)
 */
export const META_SDK_ORIGIN_DOMAIN = 'facebook.com' as const;

/**
 * Versão da API do Meta para WhatsApp (Embedded Signup)
 */
export const META_EMBEDDED_SIGNUP_VERSION = 'v4' as const;
