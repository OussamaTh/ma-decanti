/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Permet d'envoyer plusieurs photos depuis le dashboard admin
    serverActions: { bodySizeLimit: "20mb" },
  },
};

export default nextConfig;
