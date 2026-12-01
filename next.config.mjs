/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // /obrigado 404s: the old thank-you URL from earlier landing pages. The
    // marketplace is where every paid tool lives, and /sucesso is a
    // payment-confirmation screen that needs a Stripe session id, so it is not
    // a valid landing target.
    return [{ source: "/obrigado", destination: "/marketplace", statusCode: 301 }];
  },
};

export default nextConfig;
