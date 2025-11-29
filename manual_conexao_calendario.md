# Manual de Conexão do Calendário

Este guia descreve como conectar seu Google Calendar ao sistema, compartilhando-o com a Service Account.

## Compartilhar calendário com a Service Account

1. Abra o **Google Calendar** (no navegador ou app).
2. Vá em **Settings** (Configurações) → **Settings for my calendars** (Configurações dos meus calendários).
3. Selecione **[Seu calendário]** que deseja integrar.
4. Role até a seção **Share with specific people** (Compartilhar com pessoas específicas).
5. Clique em **Add people** (Adicionar pessoas).
6. Adicione o email da Service Account:
    > `calendar-service@projeto.iam.gserviceaccount.com`
    > _(Verifique o email correto da sua Service Account no Google Cloud Console)_
7. Em **Permissions** (Permissões), selecione uma das opções abaixo (necessário para criar/editar eventos):
    - **Make changes to events** (Fazer alterações nos eventos)
    - **Make changes and manage sharing** (Fazer alterações e gerenciar compartilhamento)
8. Clique em **Send** (Enviar) ou **Save** (Salvar).

Após isso, o sistema terá permissão para ler e escrever eventos no seu calendário.
