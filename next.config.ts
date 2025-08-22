import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
   webpack: (
    config,
    { buildId, dev, isServer, defaultLoaders, nextRuntime, webpack }
  ) => {
    // This is to prevent the Tesseract worker from being bundled by webpack
    if (config.resolve.fallback) {
      config.resolve.fallback.fs = false
      config.resolve.fallback.child_process = false
      config.resolve.fallback.net = false
      config.resolve.fallback.tls = false
    }
    if (isServer) {
      config.externals.push('tesseract.js/src/worker-script/index.js')
    }
    
    return config
  },
};

export default nextConfig;
