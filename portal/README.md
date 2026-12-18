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
| Awards | everyone with a role | admin, trustee, council | Recipients, certificates and payments by year. Only admins edit awards or cancel certificates. Each High Flyer / High Runner award gets a certificate number (KP2026HF01) when saved; print certificates from here. |

Roles: `admin` (managing trustee), `trustee`, `auditor` (CA, read-only), `council` (award council).

**Editing and deleting is for admins only**, in every section: an admin sees **Edit** and **Delete** on each row
(edit can also add or remove attached files). Others can only add. The server enforces this
(migration `1766102400_admin_only_edit_delete.js`), so it holds outside the page too. Exceptions kept by the server:
an award with a certificate number can't be deleted and its year/award stay fixed, and a donor linked to Accounts
entries can't be deleted (`pb_hooks/donors.pb.js`).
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

## Award certificates

Standard Certificate of Scholarship from the 2026 award year (A4 landscape, ring for a 20 mm round hologram),
generated from the Awards register:

1. When the council has chosen the students, add each one in **Awards** (award year, award, student's name
   exactly as it should be printed, date of issue). Saving gives the certificate number:
   `KP` + award year + `HF` (High Flyer) or `HR` (High Runner) + two-digit serial, e.g. `KP2027HF01`.
2. Click the number to open that certificate, or pick the year and press **Print certificates** for all of them,
   one per A4 page. Print (A4, landscape, margins None, scale 100 %, background graphics on) or Save as PDF.
   Apply the hologram, and file the PDF in Documents (category Award).
3. **Certificate register (CSV)** lists every number ever given, with its status, for the trust's records.

The new layout is drawn for 2026 onwards (the 2026 awardees, KP2026HF01 and KP2026HR01, were reissued in it).
The issuing body named on the certificate is set per year in `ISSUERS` in `certificate.html`: for 2026 it is
"The Alumni of Mechanical Engineering, Batch of 2004–08, NSS College of Engineering", and later years use the
latest entry until a new one is added.

Rules kept by the server (`pb_hooks/certificates.pb.js`, migration `1766016000_award_certificates.js`):
numbers are never changed or reused; a record with a number can't be deleted or have its year/award changed.
A wrong certificate is marked **Cancelled** (it then shows a CANCELLED watermark and is left out of the
year's batch) and a new award is added, which gets the next number. A number typed in by hand (for an older
certificate) is kept if it is free. Only a superuser can correct a number, in the PocketBase dashboard.

Design notes and printing advice: [`../certificates/README.md`](../certificates/README.md).

## Updating

Change files in `pb_public` (web page) or `pb_hooks` (server rules), or add a new file in `pb_migrations` (tables), then restart
the project in Container Manager. Never edit or delete an applied migration. Change `PB_VERSION`
in the Dockerfile and rebuild to update PocketBase; take a backup first.


## Contact us form (student enquiries)

The website's Contact us form posts to `https://portal.kpmemorialaward.com/api/enquiry`
(`pb_hooks/enquiries.pb.js`). Each request is saved in the **Enquiries** tab and emailed to the alumni list.

1. **Turnstile** (free spam test): Cloudflare > Turnstile > Add widget, hostname `www.kpmemorialaward.com`
   (and `kpmemorialaward.com`), mode Managed. Put the **site key** in `CONTACT.turnstileSiteKey` in the
   website's `index.html`; put the **secret key** in `TURNSTILE_SECRET` in Container Manager (never in git).
2. **Access bypass for one path**: Zero Trust > Access > Applications > Add a self-hosted app
   `portal.kpmemorialaward.com/api/enquiry` with one policy, action **Bypass**, include **Everyone**.
   Everything else on the portal stays behind the sign-in.
3. **Mail**: PocketBase admin > Settings > Mail: sender address and SMTP (e.g. Gmail `smtp.gmail.com`, port 587,
   with an app password). Set `ENQUIRY_NOTIFY_TO` to the trust's Gmail. Every current trustee in the Trustees tab who has an email (and no "ceased on" date) also gets a copy by Bcc.
4. Rebuild the project in Container Manager, then send a test request from the website.

At most 5 requests a day are accepted from one IP address. If the email fails, the request is still saved.
