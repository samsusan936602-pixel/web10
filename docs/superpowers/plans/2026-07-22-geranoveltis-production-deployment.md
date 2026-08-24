# Geranoveltis Production Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the current VAULTED storefront at `https://geranoveltis.com`, route inbound domain mail to the owner's Gmail address through Cloudflare, and authenticate outbound domain mail through Brevo.

**Architecture:** Build the existing Next.js application as an immutable release, run it on the supplied Ubuntu EC2 instance behind Nginx, and proxy web traffic through Cloudflare. Keep inbound mail on Cloudflare Email Routing while using Brevo only for outbound SMTP; merge SPF/DKIM/DMARC records without changing Cloudflare's MX records.

**Tech Stack:** Next.js 16, Node.js 24, systemd, Nginx, Cloudflare DNS/SSL/Email Routing API, Brevo Domains API.

---

### Task 1: Validate the deployable application snapshot

**Files:**
- Read: `package.json`
- Read: `next.config.ts`
- Create: `docs/superpowers/plans/2026-07-22-geranoveltis-production-deployment.md`

- [ ] Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` from the storefront worktree.
- [ ] Record the Git commit and dirty-tree fingerprint used for the release.
- [ ] Package the application without `.git`, caches, test output, or local secrets.

### Task 2: Provision the EC2 web runtime

**Files:**
- Create on server: `/etc/systemd/system/geranoveltis.service`
- Create on server: `/etc/nginx/sites-available/geranoveltis`
- Create on server: `/var/www/geranoveltis/releases/<release-id>/`

- [ ] Inspect the Ubuntu release, resources, open ports, firewall, and existing services without removing unrelated workloads.
- [ ] Install Node.js 24 and Nginx when absent.
- [ ] Upload the release, run `npm ci --omit=dev`, and build if the local package is not already production-ready.
- [ ] Configure systemd to bind Next.js to `127.0.0.1:3000` and Nginx to proxy ports 80/443.
- [ ] Check `systemctl is-active geranoveltis` and request the origin over loopback and the public IP.

### Task 3: Configure Cloudflare web delivery and inbound mail

**Files:**
- External configuration: Cloudflare zone `geranoveltis.com`

- [ ] Read the zone, current DNS records, SSL mode, destination addresses, Email Routing settings, and routing rules.
- [ ] Upsert proxied `A` records for `geranoveltis.com` and `www` to `204.236.182.229`.
- [ ] Enable an appropriate strict HTTPS configuration after origin TLS is ready.
- [ ] Add the supplied Gmail address as a destination if absent and preserve its verification state.
- [ ] Enable Email Routing and install its required MX/SPF records without deleting unrelated records.
- [ ] Create an enabled catch-all forwarding rule only when the destination address is verified; otherwise leave the minimum pending-verification action for the owner.

### Task 4: Authenticate Brevo outbound mail

**Files:**
- External configuration: Brevo sender domain `geranoveltis.com`
- External configuration: Cloudflare DNS for Brevo authentication

- [ ] Create or retrieve the Brevo sender domain and its exact verification, DKIM, and DMARC records.
- [ ] Upsert the returned TXT records in Cloudflare as DNS-only records.
- [ ] Merge SPF authorization into the existing apex SPF record instead of creating multiple SPF records.
- [ ] Trigger Brevo domain authentication and poll until DNS validation completes or propagation is the only remaining wait.

### Task 5: Verify and hand off

**Files:**
- Update: `docs/superpowers/plans/2026-07-22-geranoveltis-production-deployment.md`

- [ ] Verify public DNS with independent resolvers and inspect HTTP redirects, TLS certificate, and application content.
- [ ] Verify Cloudflare Email Routing settings, MX records, forwarding rule state, and Gmail destination status.
- [ ] Verify Brevo domain status and all SPF/DKIM/DMARC values.
- [ ] Report only the Gmail-side SMTP steps that require the owner's interactive authentication; do not expose API keys or the SSH private key.
