/// <reference path="../pb_data/types.d.ts" />
// Award certificates: every High-Flyer / High-Runner award gets a certificate number
// (KP + year + HF/HR + running number, e.g. KP2026HF01) and a date of issue.
// Numbers are given by pb_hooks/certificates.pb.js, can't be changed from the portal,
// and a record with a number can't be deleted: a wrong certificate is marked cancelled instead.
// Also spells the award "High Flyer" (was "High Flier"), as on the certificate and trophy.

const role = (...roles) => roles.map((r) => `@request.auth.role = "${r}"`).join(" || ");
const AWARD_WRITERS = role("admin", "trustee", "council");
const AWARDS = ["High Flyer", "High Runner", "Internship / mentorship"];

migrate(
  (app) => {
    const awards = app.findCollectionByNameOrId("awards");

    // rename "High Flier" -> "High Flyer" (allow both while the records are updated)
    const award = awards.fields.getByName("award");
    award.values = ["High Flier", ...AWARDS];
    awards.fields.add(new TextField({ name: "certificate_no", max: 20, pattern: "^KP[0-9]{4}(HF|HR)[0-9]{2,3}$" }));
    awards.fields.add(new DateField({ name: "issued_on" }));
    awards.fields.add(new BoolField({ name: "certificate_cancelled" }));
    awards.addIndex("idx_awards_certificate_no", true, "certificate_no", "certificate_no != ''");
    app.save(awards);

    for (const r of app.findAllRecords("awards")) {
      if (r.getString("award") === "High Flier") {
        r.set("award", "High Flyer");
        app.saveNoValidate(r);
      }
    }

    award.values = AWARDS;
    // the number is set once, by the server; nobody changes it from the portal
    awards.updateRule = `(${AWARD_WRITERS}) && @request.body.certificate_no:isset = false`;
    // a record that carries a certificate number stays in the register
    awards.deleteRule = `${role("admin")} && certificate_no = ""`;
    app.save(awards);
  },
  (app) => {
    const awards = app.findCollectionByNameOrId("awards");
    awards.removeIndex("idx_awards_certificate_no");
    awards.fields.removeByName("certificate_no");
    awards.fields.removeByName("issued_on");
    awards.fields.removeByName("certificate_cancelled");
    awards.fields.getByName("award").values = ["High Flier", "High Runner", "Internship / mentorship", "High Flyer"];
    awards.updateRule = AWARD_WRITERS;
    awards.deleteRule = role("admin");
    app.save(awards);
  }
);
