/** @type {import('next').NextConfig} */
const nextConfig = {
  // Le module n'a besoin d'aucune option particulière.
  // Note : "cacheComponents" est volontairement désactivé, car il interdit
  // les exports `runtime` / `dynamic` exigés dans app/api/analyze/route.js.
  reactStrictMode: true,
};

export default nextConfig;
