import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CloudBase 云托管部署：生成自包含运行产物，镜像体积从 1G+ 缩减到 ~200MB
  output: "standalone",
};

export default nextConfig;
