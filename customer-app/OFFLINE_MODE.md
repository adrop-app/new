# Offline mode for local development

When the admin API isn't running, you can prevent network requests and console `net::ERR_CONNECTION_REFUSED` by enabling offline mode.

Two ways to toggle:

1) Environment variable (recommended)

- Add to `.env.local` in customer-app:

  NEXT_PUBLIC_OFFLINE=1

- Restart the dev server.

2) LocalStorage flag (quick toggle in browser console)

- Enable:

  localStorage.setItem('adrop_offline', '1')

- Disable:

  localStorage.removeItem('adrop_offline')

What it does
- Skips fetch calls in `lib/api.ts` and throws an `OFFLINE: skipped` error internally (caught by components like `MarketingBanners`)
- `MarketingBanners` and similar components switch to demo content immediately without network calls
- A small circuit breaker also avoids repeated calls after failures

Notes
- Set `NEXT_PUBLIC_ADMIN_API_BASE` to target your real admin API when it's available
- In production, leave `NEXT_PUBLIC_OFFLINE` unset
