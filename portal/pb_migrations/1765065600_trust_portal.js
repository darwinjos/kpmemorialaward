/// <reference path="../pb_data/types.d.ts" />
// KP Memorial Trust portal: tables and access rules.
// Roles (set on each user by a superuser or an "admin"):
//   admin   = managing trustee, full control
//   trustee = can view everything and add records/documents
//   auditor = CA / auditor, read-only on accounts, trustees and documents
//   council = award council, sees award records and award documents only

const role = (...roles) => roles.map((r) => `@request.auth.role = "${r}"`).join(" || ");
const ALL_TRUST = role("admin", "trustee", "auditor");
const WRITERS = role("admin", "trustee");
const ADMIN = role("admin");
const MB = 1024 * 1024;

const stamps = () => [
  { type: "autodate", name: "created", onCreate: true, onUpdate: false },
  { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
];

migrate(
  (app) => {
    // ---- users: add role + phone, no public sign-up ----
    const users = app.findCollectionByNameOrId("users");
    users.fields.add(new SelectField({ name: "role", maxSelect: 1, values: ["admin", "trustee", "auditor", "council"] }));
    users.fields.add(new TextField({ name: "phone", max: 30 }));
    users.listRule = `${ADMIN} || id = @request.auth.id`;
    users.viewRule = `${ADMIN} || id = @request.auth.id`;
    users.createRule = null; // accounts are created by a superuser only
    users.updateRule = `${ADMIN} || (id = @request.auth.id && @request.body.role:isset = false)`;
    users.deleteRule = null;
    app.save(users);

    // ---- trustees register ----
    app.save(
      new Collection({
        type: "base",
        name: "trustees",
        listRule: ALL_TRUST,
        viewRule: ALL_TRUST,
        createRule: ADMIN,
        updateRule: ADMIN,
        deleteRule: null,
        fields: [
          { type: "text", name: "full_name", required: true, max: 150, presentable: true },
          { type: "select", name: "position", maxSelect: 1, values: ["Settlor", "Managing Trustee", "Trustee", "Treasurer", "Secretary"] },
          { type: "relation", name: "user", collectionId: users.id, maxSelect: 1, cascadeDelete: false },
          { type: "email", name: "email" },
          { type: "text", name: "phone", max: 30 },
          { type: "text", name: "address", max: 500 },
          { type: "text", name: "pan", pattern: "^[A-Z]{5}[0-9]{4}[A-Z]$" },
          { type: "select", name: "citizenship", maxSelect: 1, values: ["Indian citizen", "OCI", "Foreign citizen"] },
          { type: "text", name: "country_of_residence", max: 60 },
          { type: "date", name: "appointed_on" },
          { type: "date", name: "ceased_on" },
          { type: "bool", name: "bank_signatory" },
          { type: "file", name: "consent_letter", maxSelect: 1, maxSize: 10 * MB, protected: true },
          { type: "file", name: "id_proof", maxSelect: 2, maxSize: 10 * MB, protected: true },
          { type: "text", name: "notes", max: 2000 },
          ...stamps(),
        ],
      })
    );

    // ---- documents vault ----
    app.save(
      new Collection({
        type: "base",
        name: "documents",
        listRule: `${ALL_TRUST} || (${role("council")} && category = "Award")`,
        viewRule: `${ALL_TRUST} || (${role("council")} && category = "Award")`,
        createRule: `(${WRITERS}) && @request.body.uploaded_by = @request.auth.id`,
        updateRule: ADMIN,
        deleteRule: ADMIN,
        fields: [
          { type: "text", name: "title", required: true, max: 200, presentable: true },
          {
            type: "select",
            name: "category",
            required: true,
            maxSelect: 1,
            values: [
              "Trust deed",
              "Sub-Registrar",
              "PAN",
              "Bank",
              "Tax registration (s.332)",
              "Donor approval (s.354)",
              "Audit & returns",
              "Resolution",
              "Award",
              "Other",
            ],
          },
          { type: "file", name: "files", required: true, maxSelect: 10, maxSize: 25 * MB, protected: true },
          { type: "date", name: "issued_on" },
          { type: "date", name: "valid_until" },
          { type: "relation", name: "uploaded_by", collectionId: users.id, maxSelect: 1 },
          { type: "text", name: "notes", max: 2000 },
          ...stamps(),
        ],
      })
    );

    // ---- donors (Indian citizens only: FCRA) ----
    const donors = new Collection({
      type: "base",
      name: "donors",
      listRule: ALL_TRUST,
      viewRule: ALL_TRUST,
      // Money from OCI or foreign citizens is a foreign contribution under FCRA, so the
      // database refuses any donor who is not marked as an Indian citizen.
      createRule: `(${WRITERS}) && @request.body.citizenship = "Indian citizen"`,
      updateRule: `(${WRITERS}) && (@request.body.citizenship:isset = false || @request.body.citizenship = "Indian citizen")`,
      deleteRule: ADMIN,
      fields: [
        { type: "text", name: "name", required: true, max: 150, presentable: true },
        { type: "select", name: "citizenship", required: true, maxSelect: 1, values: ["Indian citizen"] },
        { type: "text", name: "pan", pattern: "^[A-Z]{5}[0-9]{4}[A-Z]$" },
        { type: "email", name: "email" },
        { type: "text", name: "phone", max: 30 },
        { type: "text", name: "address", max: 500 },
        { type: "text", name: "notes", max: 1000 },
        ...stamps(),
      ],
    });
    app.save(donors);

    // ---- accounts ledger ----
    app.save(
      new Collection({
        type: "base",
        name: "ledger",
        listRule: ALL_TRUST,
        viewRule: ALL_TRUST,
        createRule: `(${WRITERS}) && @request.body.entered_by = @request.auth.id`,
        updateRule: ADMIN, // entries stay as entered; only a managing trustee corrects them
        deleteRule: ADMIN,
        fields: [
          { type: "date", name: "date", required: true },
          { type: "select", name: "direction", required: true, maxSelect: 1, values: ["Receipt", "Payment"] },
          {
            type: "select",
            name: "category",
            required: true,
            maxSelect: 1,
            values: [
              "Donation - corpus",
              "Donation - general",
              "Bank interest",
              "Award payment",
              "Certificates & event",
              "Registration & legal",
              "Audit fees",
              "Bank charges",
              "Other",
            ],
          },
          { type: "number", name: "amount", required: true, min: 0.01 },
          { type: "select", name: "mode", maxSelect: 1, values: ["Bank transfer", "UPI", "Cheque", "Cash"] },
          { type: "relation", name: "donor", collectionId: donors.id, maxSelect: 1 },
          { type: "text", name: "party", max: 150 },
          { type: "text", name: "reference", max: 100 },
          { type: "text", name: "receipt_no", max: 50 },
          { type: "text", name: "description", max: 500, presentable: true },
          { type: "file", name: "attachment", maxSelect: 3, maxSize: 10 * MB, protected: true },
          { type: "relation", name: "entered_by", collectionId: users.id, maxSelect: 1 },
          ...stamps(),
        ],
        indexes: ["CREATE INDEX idx_ledger_date ON ledger (date)"],
      })
    );

    // ---- meetings & resolutions ----
    app.save(
      new Collection({
        type: "base",
        name: "meetings",
        listRule: ALL_TRUST,
        viewRule: ALL_TRUST,
        createRule: WRITERS,
        updateRule: ADMIN,
        deleteRule: ADMIN,
        fields: [
          { type: "date", name: "date", required: true },
          { type: "select", name: "kind", maxSelect: 1, values: ["Trustee meeting", "Annual meeting", "Council meeting", "Circular resolution"] },
          { type: "text", name: "title", required: true, max: 200, presentable: true },
          { type: "text", name: "attendees", max: 1000 },
          { type: "editor", name: "minutes" },
          { type: "editor", name: "resolutions" },
          { type: "file", name: "signed_copy", maxSelect: 3, maxSize: 10 * MB, protected: true },
          ...stamps(),
        ],
      })
    );

    // ---- awards ----
    const AWARD_VIEW = role("admin", "trustee", "auditor", "council");
    app.save(
      new Collection({
        type: "base",
        name: "awards",
        listRule: AWARD_VIEW,
        viewRule: AWARD_VIEW,
        createRule: role("admin", "trustee", "council"),
        updateRule: role("admin", "trustee", "council"),
        deleteRule: ADMIN,
        fields: [
          { type: "number", name: "year", required: true, min: 2023, onlyInt: true },
          { type: "text", name: "recipient", required: true, max: 150, presentable: true },
          { type: "select", name: "award", maxSelect: 1, values: ["High Flier", "High Runner", "Internship / mentorship"] },
          { type: "text", name: "semester", max: 10 },
          { type: "number", name: "amount", min: 0 },
          { type: "date", name: "paid_on" },
          { type: "text", name: "notes", max: 1000 },
          ...stamps(),
        ],
      })
    );
  },
  (app) => {
    for (const name of ["awards", "meetings", "ledger", "donors", "documents", "trustees"]) {
      try {
        app.delete(app.findCollectionByNameOrId(name));
      } catch (_) {}
    }
    const users = app.findCollectionByNameOrId("users");
    users.fields.removeByName("role");
    users.fields.removeByName("phone");
    app.save(users);
  }
);
