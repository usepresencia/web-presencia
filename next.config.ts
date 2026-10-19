import type { NextConfig } from 'next';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('./package.json');

const adminDomain = process.env.NEXT_PUBLIC_ADMIN_DOMAIN ?? '';

// Derive WebSocket origin from NEXT_PUBLIC_API_DOMAIN (http→ws, https→wss)
const apiDomain = process.env.NEXT_PUBLIC_API_DOMAIN ?? '';
let wsOrigin = '';
try {
    const u = new URL(apiDomain);
    wsOrigin = `${u.protocol === 'https:' ? 'wss:' : 'ws:'}//${u.host}`;
} catch {
    // env var not set or invalid — omit from CSP
}

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://connect.facebook.net;
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://res.cloudinary.com;
  font-src 'self';
  connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.cloudinary.com https://graph.facebook.com https://www.facebook.com ${adminDomain} ${wsOrigin};
  frame-ancestors 'none';
`
    .replace(/\s{2,}/g, ' ')
    .trim();

const nextConfig: NextConfig = {
    output: 'standalone',
    reactCompiler: true,
    // Só afeta modo dev: libera o HMR (webpack-hmr websocket) quando acessado pelo
    // IP da rede local em vez de localhost (ex: "Network: http://192.168.1.x:3000"
    // que o próprio next dev imprime). Sem isso, o HMR fica bloqueado por padrão
    // (proteção contra cross-origin) e o dev fica sem live-reload. Ajuste o IP se
    // mudar de rede.
    allowedDevOrigins: ['192.168.1.12'],
    env: {
        NEXT_PUBLIC_APP_VERSION: pkg.version ?? '0.0.0',
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                ],
            },
        ];
    },
};

export default nextConfig;
