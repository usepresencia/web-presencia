/**
 * Toggle de ativação/desativação para configurações de notificação.
 *
 * @module NotificationToggle
 * @author agendaflow.com.br
 */
'use client';

interface NotificationToggleProps {
    enabled: boolean;
    onToggle: () => void;
}

export function NotificationToggle({ enabled, onToggle }: NotificationToggleProps) {
    return (
        <div className="flex items-center gap-3">
            <span
                className={`text-sm font-medium ${enabled ? 'text-foreground' : 'text-muted-foreground'}`}
            >
                {enabled ? 'Ativo' : 'Inativo'}
            </span>
            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={e => {
                    e.stopPropagation();
                    onToggle();
                }}
                className={`focus:ring-primary relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none ${enabled ? 'bg-primary' : 'bg-muted'}`}
            >
                <span
                    className="bg-primary-foreground pointer-events-none inline-block h-5 w-5 rounded-full shadow ring-0 transition"
                    style={{
                        transform: enabled ? 'translateX(1.25rem)' : 'translateX(0.125rem)',
                    }}
                />
            </button>
        </div>
    );
}
