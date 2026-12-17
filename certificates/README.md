# KP Memorial Awards · certificate templates

The standard certificate from 2026 onwards. The master design is the web page
[`portal/pb_public/certificate.html`](../portal/pb_public/certificate.html); everything here is made from it.

| File | Use |
|---|---|
| `KP-certificate-High-Flyer-fillable.pdf` | Fill in with Adobe Acrobat / Reader: reference no., date of issue, student's name, period. |
| `KP-certificate-High-Runner-fillable.pdf` | Same, for the High-Runner award. |

## Normal way: from the trustee portal

Add the award in the portal's **Awards** section. The server gives the certificate number
(`KP` + year + `HF`/`HR` + running number, e.g. `KP2026HF01`), keeps the register, and prints the
certificate. See the "Award certificates" section of [`portal/README.md`](../portal/README.md).

## Without the portal

* Open `portal/pb_public/certificate.html` in a browser (double-click the file), type the details and print
  or save as PDF. Parameters can also be given in the address, e.g.
  `certificate.html?code=HF&year=2026&name=Abhijith%20Vasudevan&no=KP2026HF01&date=2026-12-18`.
* Or fill one of the PDFs above.

Either way, take the next free number from the register (Awards > Certificate register CSV) and add the award
to the portal afterwards with that number, so the register stays complete.

## Wording

Award names, the field of excellence and the period come from the `AWARDS` list near the bottom of
`certificate.html`; the rest of the text is in the template above it. After changing the design, remake the
fillable PDFs (ask Claude, or print the blank form to PDF and add the four fields in Acrobat).

Fonts (self-hosted in `portal/pb_public/fonts`, free licences): UnifrakturCook (title), Tinos (text),
Arimo (header details), Andika (student's name).
