'use client';

import { DashboardLoading } from '@/components/layout/DashboardLoading';
import type { EventsChartDataDTO } from '@eiaction/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useEventsChart } from '../api/useEvents';

export function EventsChart() {
    const { data: chartData, isLoading } = useEventsChart(7);

    if (isLoading) {
        return <DashboardLoading />;
    }

    const formattedData = chartData?.map((item: EventsChartDataDTO) => ({
        ...item,
        date: format(new Date(item.date), 'dd MMM', { locale: ptBR }),
    }));

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-[#261e19] dark:bg-[#201713]">
            <h3 className="mb-6 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                Visão Geral de Eventos - Últimos 7 Dias
            </h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formattedData}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.8} />
                    <XAxis
                        dataKey="date"
                        tick={{ fill: '#2e241f' }}
                        className="dark:[&_text]:fill-[#a8998a]"
                    />
                    <YAxis tick={{ fill: '#2e241f' }} className="dark:[&_text]:fill-[#a8998a]" />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                        labelStyle={{ color: '#2e241f', fontWeight: 600, marginBottom: '4px' }}
                        itemStyle={{ color: '#2e241f' }}
                    />
                    <Legend
                        wrapperStyle={{
                            color: '#2e241f',
                            fontSize: '14px',
                            fontWeight: 500,
                        }}
                        iconType="circle"
                    />
                    <Bar dataKey="confirmed" name="Confirmados" fill="#FFB88C" />
                    <Bar dataKey="scheduled" name="Agendados" fill="#8AA3FF" />
                    <Bar dataKey="cancelled" name="Cancelados" fill="#FF8A8A" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
