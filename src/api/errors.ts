/**
 * `ApiError` isolado num módulo sem dependências, pra poder ser importado
 * também por componentes client (checar `err.status`) sem puxar `_client.ts`
 * (que importa `env.server.ts` e quebra o bundle do browser).
 *
 * @module api/errors
 * @author presencia.com.br
 */

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}
