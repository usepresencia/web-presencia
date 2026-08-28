/**
 * Tela de QR Code pra conectar via Evolution API (não oficial). Mock puramente
 * visual — não existe integração real com Evolution API ainda no backend, então
 * "Simular leitura" chama o mesmo caminho de conexão fabricada localmente que
 * o dev bypass da Meta já usa (useWhatsAppConnections reconhece o code
 * sentinela e nunca chama o backend real).
 *
 * @module WhatsAppQrCodeMock
 * @author presencia.com.br
 */
'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { QrCode, Smartphone } from 'lucide-react';
import { useMemo } from 'react';

interface WhatsAppQrCodeMockProps {
    onBack: () => void;
    onSimulateConnected: () => void;
    loading?: boolean;
}

const GRID_SIZE = 17;
const FINDER_SIZE = 5;

/** Padrão determinístico (mesmo grid sempre) só pra parecer um QR Code real. */
function buildFakeQrGrid(): boolean[][] {
    let seed = 42;
    const next = () => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed / 0x7fffffff;
    };
    const isFinderCell = (row: number, col: number) =>
        (row < FINDER_SIZE && col < FINDER_SIZE) ||
        (row < FINDER_SIZE && col >= GRID_SIZE - FINDER_SIZE) ||
        (row >= GRID_SIZE - FINDER_SIZE && col < FINDER_SIZE);

    return Array.from({ length: GRID_SIZE }, (_, row) =>
        Array.from({ length: GRID_SIZE }, (_, col) => {
            if (isFinderCell(row, col)) return false;
            return next() > 0.55;
        }),
    );
}

function FinderPattern({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x}, ${y})`}>
            <rect width={FINDER_SIZE} height={FINDER_SIZE} className="fill-foreground" />
            <rect
                x={1}
                y={1}
                width={FINDER_SIZE - 2}
                height={FINDER_SIZE - 2}
                className="fill-card"
            />
            <rect
                x={2}
                y={2}
                width={FINDER_SIZE - 4}
                height={FINDER_SIZE - 4}
                className="fill-foreground"
            />
        </g>
    );
}

export function WhatsAppQrCodeMock({
    onBack,
    onSimulateConnected,
    loading = false,
}: WhatsAppQrCodeMockProps) {
    const grid = useMemo(() => buildFakeQrGrid(), []);

    return (
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <div className="border-border-light bg-card relative rounded-2xl border p-4 shadow-(--shadow-card)">
                <svg
                    viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
                    className="h-56 w-56"
                    role="img"
                    aria-label="QR Code de exemplo (mock) para conectar via Evolution API"
                >
                    <rect width={GRID_SIZE} height={GRID_SIZE} className="fill-card" />
                    {grid.map((row, rowIndex) =>
                        row.map(
                            (filled, colIndex) =>
                                filled && (
                                    <rect
                                        key={`${rowIndex}-${colIndex}`}
                                        x={colIndex}
                                        y={rowIndex}
                                        width={1}
                                        height={1}
                                        className="fill-foreground"
                                    />
                                ),
                        ),
                    )}
                    <FinderPattern x={0} y={0} />
                    <FinderPattern x={GRID_SIZE - FINDER_SIZE} y={0} />
                    <FinderPattern x={0} y={GRID_SIZE - FINDER_SIZE} />
                </svg>
                <span className="border-border-light bg-card text-muted-foreground absolute -top-3 -right-3 flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase">
                    <QrCode className="h-3 w-3" />
                    Exemplo
                </span>
            </div>

            <div className="mt-6 max-w-sm space-y-3 text-left">
                <p className="text-foreground text-sm font-semibold">Como conectar</p>
                <ol className="text-muted-foreground space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            1
                        </span>
                        Abra o WhatsApp no celular que vai ficar conectado
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            2
                        </span>
                        Toque em Configurações → Aparelhos conectados
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            3
                        </span>
                        Toque em Conectar aparelho e aponte a câmera pro código acima
                    </li>
                </ol>
            </div>

            <div className="mt-8 flex items-center gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={loading}
                    className="border-border-light bg-background text-foreground hover:bg-muted rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
                >
                    Voltar
                </button>
                <button
                    type="button"
                    onClick={onSimulateConnected}
                    disabled={loading}
                    className={cn(
                        'inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all',
                        loading
                            ? 'bg-primary/40 text-primary-foreground/80 cursor-not-allowed'
                            : 'bg-primary-gradient text-primary-foreground shadow-sm hover:-translate-y-0.5 hover:opacity-90',
                    )}
                >
                    <Smartphone className="h-4 w-4" />
                    {loading ? 'Conectando…' : 'Simular leitura do QR Code'}
                </button>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">
                Tela de exemplo — a integração real com a Evolution API ainda vai ser implementada.
            </p>
        </div>
    );
}
