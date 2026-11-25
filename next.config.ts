import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS === "qa" && process.env.NODE_ENV === "development" ? {
    distDir: ".cache/projects-e2e-next", typescript: { tsconfigPath: "qa/firebase/tsconfig.e2e.json" },
  } : {}),
  devIndicators: false,
  typedRoutes: true,
  poweredByHeader: false,
};

export default nextConfig;
