/** @type {import('next').NextConfig} */
const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: isGithubPages ? '/website' : '',
  assetPrefix: isGithubPages ? '/website/' : '',
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? '/website' : '',
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
