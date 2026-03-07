import type { NextConfig } from 'next';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('./package.json');

const nextConfig: NextConfig = {
    output: 'standalone',
    reactCompiler: true,
    env: {
        NEXT_PUBLIC_APP_VERSION: pkg.version ?? '0.0.0',
    },
};

export default nextConfig;
