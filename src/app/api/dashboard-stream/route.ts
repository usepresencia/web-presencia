import { getSession } from '@/lib/auth/session';

export const runtime = 'nodejs';

const STATS_INTERVAL_MS = 15_000;
const ACTIVITY_INTERVAL_MS = 20_000;
const HEARTBEAT_INTERVAL_MS = 30_000;
const MAX_CONNECTION_LIFETIME_MS = 10 * 60_000;

export async function GET(req: Request) {
    const session = await getSession();
    if (!session) {
        return new Response('Unauthorized', { status: 401 });
    }

    const encoder = new TextEncoder();

    let isClosing = false;
    let statsTimer: ReturnType<typeof setInterval>;
    let activityTimer: ReturnType<typeof setInterval>;
    let heartbeatTimer: ReturnType<typeof setInterval>;
    let maxLifetimeTimer: ReturnType<typeof setTimeout>;

    const cleanup = () => {
        isClosing = true;
        clearInterval(statsTimer);
        clearInterval(activityTimer);
        clearInterval(heartbeatTimer);
        clearTimeout(maxLifetimeTimer);
    };

    const stream = new ReadableStream({
        start(controller) {
            const send = (event: string, data: Record<string, unknown> = {}) => {
                if (isClosing) return;
                try {
                    controller.enqueue(
                        encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
                    );
                } catch {
                    cleanup();
                }
            };

            send('connected', { ts: Date.now() });

            statsTimer = setInterval(() => send('refresh:stats', {}), STATS_INTERVAL_MS);
            activityTimer = setInterval(() => send('refresh:activity', {}), ACTIVITY_INTERVAL_MS);
            heartbeatTimer = setInterval(
                () => send('heartbeat', { ts: Date.now() }),
                HEARTBEAT_INTERVAL_MS,
            );

            // Rede de segurança: fecha a conexão periodicamente mesmo que o
            // abort do req.signal não dispare (ex: timeout de proxy que não
            // propaga o encerramento) — o EventSource do cliente reconecta
            // sozinho, isso só limita o tempo de vida máximo de cada conexão.
            maxLifetimeTimer = setTimeout(() => {
                cleanup();
                try {
                    controller.close();
                } catch {
                    // stream may already be in errored state
                }
            }, MAX_CONNECTION_LIFETIME_MS);

            req.signal.addEventListener('abort', () => {
                cleanup();
                try {
                    controller.close();
                } catch {
                    // stream may already be in errored state
                }
            });
        },
        cancel() {
            cleanup();
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
        },
    });
}
