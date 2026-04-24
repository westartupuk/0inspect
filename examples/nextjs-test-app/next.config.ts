import type { NextConfig } from 'next';
import { withDevInspector } from '0inspect/config';

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withDevInspector(nextConfig);
