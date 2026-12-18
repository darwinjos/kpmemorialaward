# KP Memorial Award · Certificate of Scholarship

Standard certificate from the **2026** award year: A4 landscape, with a ring for a 20 mm round
security hologram at the bottom right. (Certificates before 2026 were printed in the earlier design.)

The design is the web page [`portal/pb_public/certificate.html`](../portal/pb_public/certificate.html),
in the website's palette and type (Cinzel, Cormorant Garamond, Source Sans 3) with the KP medallion portrait.

## From the trustee portal (normal way)

1. Add each awardee in **Awards**: award year, award, student's name as it should be printed, date of issue.
   Saving gives the certificate number: `KP` + year + `HF`/`HR` + two-digit serial, e.g. `KP2027HF01`.
2. Click the number for one certificate, or choose the year and press **Print certificates** for all of them.
3. Print on A4, landscape, margins None, scale 100 %, background graphics on (or Save as PDF and send the
   PDF to a print shop). Apply the hologram inside the ring.
4. File the PDF in Documents (category Award). **Certificate register (CSV)** lists every number issued.

## Paper size

The certificate is printed on **A4** (decided 2026-12-17). The layout is drawn in A3 millimetres and scaled by
297/420 for A4, so fonts, portrait, border and seal keep their proportions; the hologram ring is drawn to the real
sticker size (`HOLOGRAM_MM`, 20 mm). Add `paper=a3` to the address, or use the link above the certificate, to print
the same design on A3.

## Without the portal

Open `portal/pb_public/certificate.html` in a browser, type the details and print. Use the next free number
from the register and add the award to the portal afterwards, so the register stays complete.

## Changing the design

Wording, award names, the issuing body for each year, the first year and the hologram size are at the top of
the script in `certificate.html` (`AWARDS`, `ISSUERS`, `FIRST_YEAR`, `HOLOGRAM_MM`). Fonts are self-hosted in `portal/pb_public/fonts`
(SIL Open Font License).

## Printing notes

* Paper: 250–300 gsm ivory or white card, matt or pearl finish.
* The guilloché border is fine line work: print at the printer's best quality, not draft.
* Most printers can't print to the paper edge; the artwork keeps 8 mm clear on every side.
