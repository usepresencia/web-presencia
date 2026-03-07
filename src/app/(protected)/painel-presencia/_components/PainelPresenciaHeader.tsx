/**
 * Cabeçalho da página Painel Presencia (padrão das demais telas, sem botão).
 *
 * @module PainelPresenciaHeader
 * @author agendaflow.com.br
 */
'use client';

export function PainelPresenciaHeader() {
    return (
        <div className="border-border-light bg-card relative z-10 w-full border-b px-4 py-4 shadow-sm sm:px-8 sm:py-6">
            <div className="flex items-center justify-between">
                <div className="min-w-0">
                    <h1 className="text-foreground text-2xl font-bold">Painel Presencia</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Configure a personalidade do assistente Presencia
                    </p>
                </div>
            </div>
        </div>
    );
}
