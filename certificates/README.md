# KP Memorial Award · Certificate of Scholarship

Standard certificate from the **2026** award year: A3 landscape, with a ring for a 30 mm round
security hologram at the bottom right. (Certificates before 2026 were printed in the earlier design.)

The design is the web page [`portal/pb_public/certificate.html`](../portal/pb_public/certificate.html),
in the website's palette and type (Cinzel, Cormorant Garamond, Source Sans 3) with the KP medallion portrait.

## From the trustee portal (normal way)

1. Add each awardee in **Awards**: award year, award, student's name as it should be printed, date of issue.
   Saving gives the certificate number: `KP` + year + `HF`/`HR` + two-digit serial, e.g. `KP2027HF01`.
2. Click the number for one certificate, or choose the year and press **Print certificates** for all of them.
3. Print on A3, landscape, margins None, scale 100 %, background graphics on (or Save as PDF and send the
   PDF to a print shop). Apply the hologram inside the ring.
4. File the PDF in Documents (category Award). **Certificate register (CSV)** lists every number issued.

## A4 draft

Add `paper=a4` to the address (or use the **A4 draft** link above the certificate) to print the same layout
on A4: everything is scaled by 297/420 (about 71 %), so fonts, portrait, border and seal keep their proportions.
The hologram ring is then about 21 mm, so A4 is meant for proofs and drafts; the final certificate is A3.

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
