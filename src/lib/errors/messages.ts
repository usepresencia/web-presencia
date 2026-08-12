/**
 * Mensagens padronizadas exibidas ao usuário (UX-friendly).
 * Use estas constantes em vez de strings soltas ou mensagens cruas da API.
 *
 * @module messages
 * @author presencia.com.br
 */

/** Erro genérico quando não for possível mapear o erro. */
export const DEFAULT_ERROR = 'Ocorreu um erro. Tente novamente.';

/** Erros gerais (HTTP / rede). */
export const Errors = {
    sessionExpired: 'Sessão expirada. Faça login novamente.',
    forbidden: 'Você não tem permissão para esta ação.',
    notFound: 'Recurso não encontrado.',
    serverError: 'Problema temporário no servidor. Tente em instantes.',
    network: 'Verifique sua conexão e tente novamente.',
    timeout: 'A requisição demorou demais. Tente novamente.',
} as const;

/** Cadastros – validação. */
export const Validation = {
    requiredField: 'Preencha este campo.',
    invalidEmail: 'Informe um e-mail válido.',
    invalidPhone: 'Telefone deve estar no formato E.164 (ex.: +5511999999999).',
    fillAllFields: 'Por favor, preencha todos os campos.',
} as const;

/** Cadastros – conflitos. */
export const Conflict = {
    phoneAlreadyExists: 'Já existe um contato com este telefone.',
} as const;

/** Contatos. */
export const Contacts = {
    loadError: 'Erro ao carregar contatos.',
    createError: 'Não foi possível criar o contato.',
    updateError: 'Contato não encontrado.',
    updateSuccess: 'As alterações foram salvas.',
    deleteSuccess: 'O contato foi excluído.',
    deleteError: 'Não foi possível excluir o contato.',
    inactivateSuccess: 'Contato inativado.',
    inactivateError: 'Não foi possível inativar o contato.',
} as const;

/** Serviços. */
export const Services = {
    loadError: 'Erro ao carregar serviços.',
    createError: 'Erro ao criar serviço.',
    updateError: 'Erro ao atualizar serviço.',
    deleteError: 'Erro ao excluir serviço.',
    deactivateError: 'Erro ao desativar serviço.',
    nameRequired: 'Preencha o nome do serviço.',
    durationMin: 'Duração deve ser de pelo menos 1 minuto.',
    uploadError: 'Falha no upload da imagem.',
} as const;

/** Integração WhatsApp. */
export const WhatsApp = {
    loadError: 'Erro ao carregar conexões WhatsApp.',
    setDefaultError: 'Erro ao definir conexão padrão.',
    disconnectError: 'Erro ao desconectar.',
    connectError: 'Não foi possível conectar. Verifique se o número está elegível para a API.',
    connectSuccess: 'Número conectado com sucesso.',
    saveConnectionError: 'Falha ao salvar conexão.',
    sendMessageError: 'Não foi possível enviar a mensagem. Tente novamente.',
    sendTemplateError:
        'Não foi possível enviar o template. Verifique se ele está aprovado pela Meta.',
    sdkNotLoaded:
        'Integração com WhatsApp não está configurada. Configure o App ID da Meta no .env.',
    signupTimeout:
        'Tempo esgotado ao aguardar confirmação da Meta. Verifique se o navegador não bloqueou o pop-up e tente novamente.',
} as const;

/** Integração Calendário. */
export const Calendar = {
    loadError: 'Erro ao carregar calendários.',
} as const;

/** Painel Presencia / perfis do assistente. */
export const Assistant = {
    loadError: 'Erro ao carregar perfil. Verifique se o backend está disponível.',
    loadProfileError: 'Erro ao carregar perfil.',
    setDefaultError: 'Erro ao definir perfil padrão.',
    saveError: 'Erro ao salvar perfil.',
    nameRequired: 'Informe o nome do assistente.',
    createSuccess: 'Perfil criado com sucesso!',
    saveSuccess: 'Perfil salvo com sucesso!',
    discardNew: 'O novo perfil não foi criado.',
    discardEdit: 'As alterações não foram salvas.',
} as const;

/** Login / autenticação. */
export const Auth = {
    invalidCredentials: 'Credenciais inválidas. Tente novamente.',
    notActivated: 'Sua conta ainda não foi ativada. Entre em contato com o suporte.',
    billingAccessDenied: 'Conta financeira não tem acesso ao painel. Use o painel administrativo.',
    passwordResetFailed: 'Não foi possível enviar o e-mail de redefinição. Tente novamente.',
    invalidActionCode: 'Link inválido ou expirado. Solicite um novo.',
    passwordResetSuccess: 'Senha redefinida com sucesso.',
    emailVerifiedSuccess: 'E-mail verificado com sucesso.',
    emailRecoveredSuccess: 'Endereço de e-mail restaurado com sucesso.',
} as const;

/** Agendamento. */
export const Appointment = {
    createError: 'Erro ao criar agendamento.',
    noServices: 'Nenhum serviço ativo. Cadastre um serviço em Serviços.',
    noSlots: 'Nenhum horário disponível neste dia.',
} as const;
