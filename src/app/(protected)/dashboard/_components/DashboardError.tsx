/**
 * Estado de erro do dashboard, com ação de tentar novamente.
 *
 * @module DashboardError
 * @author presencia.com.br
 */
interface DashboardErrorProps {
    onRetry: () => void;
}

export function DashboardError({ onRetry }: DashboardErrorProps) {
    return (
        <div className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm">
            <p className="text-muted-foreground mb-3 text-sm">Não foi possível carregar.</p>
            <button type="button" onClick={onRetry} className="text-accent text-sm hover:underline">
                Tentar novamente
            </button>
        </div>
    );
}
