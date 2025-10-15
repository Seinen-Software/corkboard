import type { NextConfig } from "next";

const REPO = 'corkboard'

const nextConfig: NextConfig = {
  output: 'export',
  basePath: `/${REPO}`,
  assetPrefix: `/${REPO}/`,
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

export default nextConfig;
