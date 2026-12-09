# KP Memorial Trust · trustee portal

A private back office for the trust, self-hosted on a Synology DS218+ (DSM 7.2, 6 GB RAM).
The public site (www.kpmemorialaward.com) stays on GitHub Pages; this portal runs at
`portal.kpmemorialaward.com` from the NAS.

- **PocketBase** (one small program: logins, database, file storage, admin dashboard)
- **Cloudflare Tunnel** so the NAS opens no router ports, with **Cloudflare Access** in front
  (only listed trustee emails get past a one-time email code)
- **Tailscale** for the admin's own access to DSM and the PocketBase dashboard
- **Hyper Backup** for an off-NAS copy of `pb_data`

## What's in the portal

| Section | Who sees it | Who adds | Notes |
|---|---|---|---|
| Accounts (ledger) | admin, trustee, auditor | admin, trustee | Receipts/payments, bills attached, FY filter, CSV export, 85% application check. Only admins edit or delete entries. |
| Donors | admin, trustee, auditor | admin, trustee | The database refuses any donor not marked "Indian citizen" (FCRA). |
| Documents | admin, trustee, auditor; council sees "Award" only | admin, trustee | Deed, Sub-Registrar, PAN, bank, s.332 / s.354 orders, audit, resolutions. Files need a signed-in token. |
| Media | everyone | admin, trustee, council | Logos, brochures, posters, banners, certificate templates, social posts, ads, press coverage (print and digital). Upload under 100 MB at a time (Cloudflare Free limit); link larger videos in notes. |
| Trustees | admin, trustee, auditor | admin | Register with appointment/cessation dates, consent letters, ID proofs. |
| Meetings | admin, trustee, auditor | admin, trustee | Minutes, resolutions, signed copies. |
| Awards | everyone with a role | admin, trustee, council | Recipients and payments by year. |

Roles: `admin` (managing trustee), `trustee`, `auditor` (CA, read-only), `council` (award council).
There is no public sign-up: accounts are created in the PocketBase dashboard.

## Setup on the NAS

1. **Shared folder**: DSM > Control Panel > Shared Folder > create `docker`. Copy this `portal`
   folder to `/volume1/docker/kp-portal`.
2. **Container Manager**: Package Center > install Container Manager.
3. **Cloudflare**: add `kpmemorialaward.com` to a free Cloudflare account. Copy the existing DNS
   records (GitHub Pages A/AAAA and `www` CNAME, MX if any) and switch the nameservers at Strato.
   Zero Trust > Networks > Tunnels > create tunnel "kp-nas" (Docker), copy the token.
   Add public hostname `portal.kpmemorialaward.com` -> `http://pocketbase:8090`.
4. **Access**: Zero Trust > Access > Applications > self-hosted app for `portal.kpmemorialaward.com`,
   policy "Allow" for the trustees' emails, login method One-time PIN. Add a second app for
   `portal.kpmemorialaward.com/_/` (the dashboard) allowing only the admin's email.
5. **Start**: in `kp-portal`, copy `.env.example` to `.env` and paste the token. Container Manager >
   Project > Create > path `/volume1/docker/kp-portal`, use the existing docker-compose.yml > Build.
6. **First superuser**: open `http://<NAS-IP>:8090/_/` on the home network and create the superuser.
   Settings: Application URL `https://portal.kpmemorialaward.com`; Mail settings (SMTP) for password
   resets; Settings > Backups: daily automatic backup; trusted proxy header `CF-Connecting-IP`.
7. **Users**: Collections > users > New record for each trustee (email, name, role, password or
   reset email). Optionally link each person in the Trustees register.
8. **Tailscale**: Package Center > Tailscale, sign in. Use it to reach DSM and the dashboard from outside.
9. **Hyper Backup**: back up `/volume1/docker/kp-portal/pb_data` daily to a USB disk or a cloud target.
10. **Hardening**: DSM 2-factor sign-in, auto-block on, no router port-forwards, DSM and package updates on.

## Updating

Change files in `pb_public` (web page) or add a new file in `pb_migrations` (tables), then restart
the project in Container Manager. Never edit or delete an applied migration. Change `PB_VERSION`
in the Dockerfile and rebuild to update PocketBase; take a backup first.
