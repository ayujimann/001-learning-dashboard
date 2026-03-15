/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // パスの問題を回避
    config.resolve.symlinks = false;
    // パスの解決を改善
    config.resolve.modules = [
      path.resolve(__dirname, 'node_modules'),
      'node_modules',
    ];
    return config;
  },
  // SWCを無効化してBabelを使用（パスの問題回避）
  swcMinify: false,
  experimental: {
    // SWCコンパイラを無効化
    swcFileReading: false,
  },
}

module.exports = nextConfig
