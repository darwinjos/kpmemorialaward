/// <reference path="../pb_data/types.d.ts" />
// Only an admin (managing trustee) can edit or delete records, in every section.
// Trustees and the award council can still add records where they could before.
// Kept from earlier rules: a donor must stay an Indian citizen (FCRA), an award's
// certificate number is never changed from the portal, and an award that carries a
// certificate number can't be deleted (it is marked cancelled instead).

const role = (...roles) => roles.map((r) => `@request.auth.role = "${r}"`).join(" || ");
const ADMIN = role("admin");

const RULES = {
  ledger: { update: ADMIN, delete: ADMIN },
  donors: {
    update: `(${ADMIN}) && (@request.body.citizenship:isset = false || @request.body.citizenship = "Indian citizen")`,
    delete: ADMIN,
  },
  documents: { update: ADMIN, delete: ADMIN },
  media: { update: ADMIN, delete: ADMIN },
  trustees: { update: ADMIN, delete: ADMIN },
  meetings: { update: ADMIN, delete: ADMIN },
  awards: {
    update: `(${ADMIN}) && @request.body.certificate_no:isset = false`,
    delete: `(${ADMIN}) && certificate_no = ""`,
  },
};

// the rules as they were before this migration, for rolling back
const BEFORE = {
  ledger: { update: ADMIN, delete: ADMIN },
  donors: {
    update: `(${role("admin", "trustee")}) && (@request.body.citizenship:isset = false || @request.body.citizenship = "Indian citizen")`,
    delete: ADMIN,
  },
  documents: { update: ADMIN, delete: ADMIN },
  media: { update: ADMIN, delete: ADMIN },
  trustees: { update: ADMIN, delete: null },
  meetings: { update: ADMIN, delete: ADMIN },
  awards: {
    update: `(${role("admin", "trustee", "council")}) && @request.body.certificate_no:isset = false`,
    delete: `${ADMIN} && certificate_no = ""`,
  },
};

const apply = (app, rules) => {
  for (const [name, r] of Object.entries(rules)) {
    const c = app.findCollectionByNameOrId(name);
    c.updateRule = r.update;
    c.deleteRule = r.delete;
    app.save(c);
  }
};

migrate(
  (app) => apply(app, RULES),
  (app) => apply(app, BEFORE)
);
