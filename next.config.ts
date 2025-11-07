import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Fix for tesseract.js in server-side
      config.resolve.alias = {
        ...config.resolve.alias,
        canvas: false,
      };
      
      // Don't bundle tesseract.js in server - use it as external
      config.externals = config.externals || [];
      if (typeof config.externals === 'object' && !Array.isArray(config.externals)) {
        config.externals = [config.externals];
      }
      if (Array.isArray(config.externals)) {
        config.externals.push('tesseract.js');
      }
    }
    
    // Fix for tesseract.js worker - allow node modules
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };

    return config;
  },
};

export default nextConfig;
