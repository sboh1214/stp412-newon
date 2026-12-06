import type { NextConfig } from "next";

// GitHub Pages(프로젝트 페이지)에 정적 파일로 배포한다.
// 주소: https://<계정>.github.io/stp412-newon/
export const BASE_PATH = "/stp412-newon";

const nextConfig: NextConfig = {
  output: "export",
  basePath: BASE_PATH,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: BASE_PATH },
};

export default nextConfig;
