/**
 * Card de exibição de um contato com dados, estágio e ações de editar/abrir Presencia.
 *
 * @module ContactCard
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalContactDTO } from '@/lib/api-client';
import { STAGE_LABELS } from '../_utils/constants';
import {
    CalendarPlus,
    Edit,
    EllipsisVertical,
    Mail,
    MessageSquare,
    Phone,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';

interface ContactCardProps {
    contact: ProfessionalContactDTO;
    onEdit?: (contact: ProfessionalContactDTO) => void;
    onDelete?: (contact: ProfessionalContactDTO) => void;
    onReactivate?: (contact: ProfessionalContactDTO) => void;
    onNewAppointment?: (contact: ProfessionalContactDTO) => void;
}

function getInitials(name: string | null): string {
    if (!name || !name.trim()) return '?';
    return name
        .trim()
        .split(/\s+/)
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

function getAvatarColor(name: string | null): string {
    const colors = [
        'bg-purple-500',
        'bg-blue-500',
        'bg-green-500',
        'bg-accent',
        'bg-pink-500',
        'bg-indigo-500',
    ];
    const index = (name ?? '?').charCodeAt(0) % colors.length;
    return colors[index];
}

export function ContactCard({
    contact,
    onEdit,
    onDelete,
    onReactivate,
    onNewAppointment,
}: ContactCardProps) {
    const router = useRouter();
    const displayName = contact.name ?? 'Sem nome';
    const stageLabel = STAGE_LABELS[contact.stage as keyof typeof STAGE_LABELS] ?? contact.stage;
    const hasConversation = !!contact.conversationId;
    const isInactive = contact.stage === 'inactive';

    const handleOpenPresencia = () => {
        if (contact.conversationId) router.push(`/presencia/${contact.conversationId}`);
    };

    const dropdownOptions = [
        {
            label: 'Novo agendamento',
            onClick: () => onNewAppointment?.(contact),
            Icon: <CalendarPlus className="h-4 w-4" />,
        },
        {
            label: 'Editar',
            onClick: () => onEdit?.(contact),
            Icon: <Edit className="h-4 w-4" />,
        },
        isInactive
            ? {
                label: 'Reativar contato',
                onClick: () => onReactivate?.(contact),
                Icon: <UserPlus className="h-4 w-4" />,
            }
            : {
                label: 'Excluir contato',
                onClick: () => onDelete?.(contact),
                Icon: <Trash2 className="h-4 w-4" />,
            },
        {
            label: hasConversation ? 'Abrir Presencia' : 'Sem conversa ainda',
            onClick: handleOpenPresencia,
            Icon: <MessageSquare className="h-4 w-4" />,
            disabled: !hasConversation,
        },
    ];

    const actionButtonClass =
        'rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

    return (
        <div className="relative rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="absolute right-4 top-4 flex flex-wrap justify-end gap-2">
                <div className="hidden flex-wrap gap-2 min-[1400px]:flex">
                    <button
                        type="button"
                        onClick={() => onNewAppointment?.(contact)}
                        className={actionButtonClass}
                        title="Novo agendamento"
                    >
                        <CalendarPlus className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onEdit?.(contact)}
                        className={actionButtonClass}
                        title="Editar"
                    >
                        <Edit className="h-4 w-4" />
                    </button>
                    {isInactive ? (
                        <button
                            type="button"
                            onClick={() => onReactivate?.(contact)}
                            className={actionButtonClass}
                            title="Reativar contato"
                        >
                            <UserPlus className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => onDelete?.(contact)}
                            className={actionButtonClass}
                            title="Excluir contato"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={handleOpenPresencia}
                        disabled={!hasConversation}
                        className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
                        title={hasConversation ? 'Abrir Presencia' : 'Sem conversa ainda'}
                    >
                        <MessageSquare className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex min-[1400px]:hidden">
                    <DropdownMenu options={dropdownOptions} hideChevron>
                        <EllipsisVertical className="h-4 w-4" />
                    </DropdownMenu>
                </div>
            </div>

            <div className="mb-4 flex items-center gap-4">
                <div
                    className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${getAvatarColor(contact.name)} text-lg font-semibold text-white`}
                >
                    {getInitials(contact.name)}
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-foreground">
                        {displayName}
                    </h3>
                    <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                        {stageLabel}
                    </span>
                </div>
            </div>

            <div className="space-y-2">
                {contact.email ? (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{contact.email}</span>
                    </div>
                ) : null}
                {contact.phoneE164 ? (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span>{contact.phoneE164}</span>
                    </div>
                ) : null}
                {contact.lastMessagePreview ? (
                    <p className="mt-2 truncate text-xs text-muted-foreground">
                        {contact.lastMessagePreview}
                    </p>
                ) : null}
            </div>

            {contact.tags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                    {contact.tags.map(t => (
                        <span
                            key={t}
                            className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                            {t}
                        </span>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
