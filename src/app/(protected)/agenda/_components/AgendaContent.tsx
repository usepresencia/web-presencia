/**
 * Conteúdo principal da página de agenda, exibindo faixa de datas, filtros e lista de agendamentos do dia.
 *
 * @module AgendaContent
 * @author agendaflow.com.br
 */
'use client';

import { Calendar } from 'lucide-react';
import { useState } from 'react';
import { useAgendaDay } from '../_hooks/useAgendaDay';
import { AgendaDateStrip } from './AgendaDateStrip';
import { AgendaDayHeader } from './AgendaDayHeader';
import { AgendaSkeleton } from './AgendaSkeleton';
import { AppointmentCard } from './AppointmentCard';
import { AppointmentDetailModal } from './AppointmentDetailModal';

export function AgendaContent() {
    const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
    const {
        selectedDate,
        setSelectedDate,
        weekDays,
        appointments,
        loading,
        filter,
        setFilter,
        goPrevWeek,
        goNextWeek,
    } = useAgendaDay();

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6">
            <AgendaDateStrip
                weekDays={weekDays}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                onPrev={goPrevWeek}
                onNext={goNextWeek}
            />

            <AgendaDayHeader
                date={selectedDate}
                count={appointments.length}
                filter={filter}
                onFilterChange={setFilter}
            />

            {loading ? (
                <AgendaSkeleton />
            ) : appointments.length === 0 ? (
                <div className="border-primary/15 bg-card flex flex-col items-center justify-center rounded-xl border py-16 shadow-sm">
                    <Calendar className="text-muted-foreground mb-4 h-12 w-12" />
                    <p className="text-muted-foreground">Nenhum agendamento para este dia.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {appointments.map(apt => (
                        <AppointmentCard
                            key={apt.id}
                            appointment={apt}
                            onSelect={() => setSelectedAppointmentId(apt.id)}
                        />
                    ))}
                </div>
            )}

            <AppointmentDetailModal
                open={selectedAppointmentId !== null}
                appointmentId={selectedAppointmentId}
                onClose={() => setSelectedAppointmentId(null)}
            />
        </div>
    );
}
