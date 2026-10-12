# Project backup and recovery — 2026-10-12

Repository: https://github.com/samsusan936602-pixel/web10 (private).

This snapshot preserves the local storefront code, uncommitted payment migration, deployment configuration, documentation and non-cache research/QA artifacts before the owner-requested local cleanup. It is a backup snapshot, not a new production deployment or a claim that the payment flow has passed production QA.

The `main` branch contains the latest storefront snapshot. The `master` branch preserves the original planning/handoff history. The `codex/vaulted-storefront` branch preserves the storefront development history. A dated backup tag identifies this snapshot.

To resume from GitHub, clone the repository into a fresh directory and run `npm ci`. Review `package.json`, `deploy/`, and `docs/operations/2026-09-08-payment-migration.md` before building or deploying. Never commit actual environment files or private keys.

## Existing production locations

Site: https://geranoveltis.com

The checked-in configuration and migration notes identify:

- Static website: `/var/www/geranoveltis/current`, with previous releases under `/var/www/geranoveltis/releases`.
- Payment application: `/opt/geranoveltis-payments/current`.
- Payment service: `geranoveltis-payments`, loopback port 3101.
- Runtime secrets: `/etc/geranoveltis-payments.env` (root-only, mode 600).
- Durable order state: `/var/lib/geranoveltis-payments`.

These are documentary references; this backup task does not log in to, modify, or verify the live server. The historical EC2 IP in the July deployment plan is not confirmed as the current origin after the Alibaba Cloud migration. Confirm the current host and SSH user before connecting.

For direct server changes, first inspect the active symlinks, Nginx configuration, systemd service and secret environment path. Preserve orders and environment files, make a server-side backup, and use a new release directory. Record source changes in GitHub so later deployments preserve them. The static website directory contains generated output; use the GitHub source for rebuilds if the server has no full source checkout.

Local cleanup preserves only `.local-deploy/` in the original project directory. SSH credentials in `C:\Users\app\.ssh` and GitHub authentication in the Windows credential store remain in their existing locations. Runtime server credentials remain on the server and are not copied into GitHub.
