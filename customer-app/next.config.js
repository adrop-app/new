/** Customer App Next.js Config */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // حذف هشدار React DevTools
  
  // حذف CSS preload warnings
  experimental: {
    optimizePackageImports: ['antd', '@ant-design/icons'],
    turbo: {
      rules: {
        '*.css': {
          loaders: ['css-loader'],
          as: '*.css',
        },
      },
    },
  },
  
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  
  // بهینه‌سازی webpack بدون تغییر devtool
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // حذف تنظیم devtool که باعث warning میشه
      // Next.js خودش بهترین devtool رو انتخاب می‌کنه
      
      // بهینه‌سازی CSS loading
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            styles: {
              name: 'styles',
              test: /\.(css|scss)$/,
              chunks: 'all',
              enforce: true,
            },
          },
        },
      }
    }
    return config
  },
  
  // حذف CSS preload warning
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error']
    } : false,
  },
  
  // بهینه‌سازی CSS preloading
  optimizeFonts: false,
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: 'http://localhost:3000/uploads/:path*',
      },
    ];
  },
  modularizeImports: {
    antd: {
      transform: 'antd/es/{{member}}',
      preventFullImport: true,
    },
    '@ant-design/icons': {
      transform: '@ant-design/icons/es/icons/{{member}}',
      preventFullImport: true,
    },
  },
}
module.exports = nextConfig
