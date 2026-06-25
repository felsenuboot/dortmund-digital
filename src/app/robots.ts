import type { MetadataRoute } from 'next';

/**
 * /robots.txt — allow the public site, keep crawlers out of the API surface
 * (cron, subscribe, geocode/waste/departures proxies). robots.txt is advisory,
 * not an access control; the real protection lives in the route handlers.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
  };
}
