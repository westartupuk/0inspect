import type { NextConfig } from 'next';
import { withDevInspector } from '0inspector/config';

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withDevInspector(nextConfig);
