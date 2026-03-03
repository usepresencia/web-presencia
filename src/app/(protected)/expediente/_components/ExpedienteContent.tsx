/**
 * Conteúdo principal da página de expediente com listagem e edição de horários por dia.
 *
 * @module ExpedienteContent
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/lib/ui/tooltip';
import { useAvailability } from '../_hooks/useAvailability';
import {
    DAY_LABELS,
    DAYS_ORDER,
    formatWindowsSummary,
    isDayOpen,
} from '../_utils/availability';
import { DayRowCard } from './DayRowCard';
import { ExpedienteHeader } from './ExpedienteHeader';
import { ExpedienteSkeleton } from './ExpedienteSkeleton';

export function ExpedienteContent() {
    const {
        loading,
        saving,
        dayRows,
        expandedDay,
        setExpandedDay,
        allowOverrun,
        setAllowOverrun,
        saveAvailability,
        updateWindow,
        addWindow,
        removeWindow,
        setDayOpenClosed,
    } = useAvailability();

    const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

    const handleConfirmSave = async () => {
        await saveAvailability();
    };

    return (
        <div className="flex h-full flex-col bg-muted">
            <ExpedienteHeader
                onSave={() => setConfirmSaveOpen(true)}
                saving={saving}
                loading={loading}
            />

            <ConfirmationDialog
                open={confirmSaveOpen}
                onOpenChange={setConfirmSaveOpen}
                title="Salvar expediente"
                description="Deseja salvar as alterações nos horários de atendimento e na opção de encaixe estendido?"
                confirmLabel="Salvar"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmSave}
            />

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
                <div className="mx-auto max-w-3xl space-y-3 sm:space-y-4">
                    {!loading && (
                        <div className="flex items-center justify-between rounded-xl border border-primary/15 bg-card px-4 py-3 shadow-sm">
                            <TooltipProvider delayDuration={300}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-help text-sm font-medium text-foreground">
                                            Ativar encaixe estendido
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom" className="max-w-[260px]">
                                        Permite agendar além do último horário do expediente.
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={allowOverrun}
                                aria-label="Ativar encaixe estendido"
                                onClick={() => setAllowOverrun(prev => !prev)}
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${allowOverrun ? 'bg-primary' : 'bg-muted'}`}
                            >
                                <span
                                    className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition"
                                    style={{
                                        transform: allowOverrun
                                            ? 'translateX(1.25rem)'
                                            : 'translateX(0.125rem)',
                                    }}
                                />
                            </button>
                        </div>
                    )}
                    {loading ? (
                        <ExpedienteSkeleton />
                    ) : (
                        DAYS_ORDER.map(dayOfWeek => {
                                const windows = dayRows[dayOfWeek] ?? [];
                                const label = DAY_LABELS[dayOfWeek];
                                const open = isDayOpen(windows);
                                const isExpanded = expandedDay === dayOfWeek;
                                const summary = formatWindowsSummary(windows);
                                return (
                                    <DayRowCard
                                        key={dayOfWeek}
                                        dayOfWeek={dayOfWeek}
                                        label={label}
                                        windows={windows}
                                        open={open}
                                        summary={summary}
                                        isExpanded={isExpanded}
                                        onToggleExpand={() =>
                                            setExpandedDay(
                                                isExpanded ? null : dayOfWeek,
                                            )
                                        }
                                        onOpenClosedChange={open =>
                                            setDayOpenClosed(dayOfWeek, open)
                                        }
                                        onUpdateWindow={updateWindow}
                                        onAddWindow={addWindow}
                                        onRemoveWindow={removeWindow}
                                    />
                                );
                            })
                    )}
                </div>
            </div>
        </div>
    );
}
