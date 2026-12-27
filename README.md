# Bilash website

Next.js storefront and dashboards for the Bilash marketplace. Data comes from the Go API, which lives in its own repository.

## Run it locally

Start the API first, then:

```bash
cp .env.example .env.local    # set PROXY_SECRET to the same value as the API
npm install
npm run dev                   # http://localhost:3000
```

## Settings

| Name | What it is |
|---|---|
| `BACKEND_URL` | Address of the API. Only this server uses it. |
| `PROXY_SECRET` | Shared with the API, so it can tell visitors apart |
| `NEXT_PUBLIC_SITE_URL` | Public address of this website |
| `NEXT_PUBLIC_IMAGE_HOSTS` | Hosts product photos may come from, separated by commas |

## Where things are

| Path | Who it is for |
|---|---|
| `/` | Shoppers |
| `/account` | Customers |
| `/vendor/dashboard` | Vendors |
| `/reseller/dashboard` | Resellers |
| `/admin/dashboard` | Staff |

Shared parts are in `app/component`: `shop` for the store, `dash` for the dashboards and `ui` for buttons, fields and tables.

## Before you push

```bash
npm run lint
npm run build
```

The API must be running and reachable at `BACKEND_URL` during the build, because the homepage is rendered then.
