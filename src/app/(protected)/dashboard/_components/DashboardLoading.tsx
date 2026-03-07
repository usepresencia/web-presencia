/**
 * Estado de carregamento do dashboard com placeholders em skeleton.
 *
 * @module DashboardLoading
 * @author agendaflow.com.br
 */
import { Skeleton } from '@/lib/ui/Skeleton';

export function DashboardLoading() {
    return (
        <div className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm">
            <Skeleton className="mb-4 h-5 w-40" />
            <Skeleton className="mb-3 h-4 w-full" />
            <Skeleton className="mb-3 h-4 w-full" />
            <Skeleton className="mb-3 h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </div>
    );
}
