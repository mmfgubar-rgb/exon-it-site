/** @type {import('next').NextConfig} */
module.exports = (phase) => ({
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
});
