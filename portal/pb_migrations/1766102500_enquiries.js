/// <reference path="../pb_data/types.d.ts" />
// Student enquiries from the website's Contact us form (guidance, internships, careers, seminars...).
// Nobody creates these through the API: only the /api/enquiry route (pb_hooks/enquiries.pb.js) saves them,
// after checking the Turnstile spam test. Trustees, the award council and auditors can read them;
// only an admin updates the status or deletes one.

const role = (...roles) => roles.map((r) => `@request.auth.role = "${r}"`).join(" || ");

migrate(
  (app) => {
    app.save(
      new Collection({
        type: "base",
        name: "enquiries",
        listRule: role("admin", "trustee", "council"),
        viewRule: role("admin", "trustee", "council"),
        createRule: null,
        // the student's own words stay as sent; an admin only changes the follow-up fields
        updateRule: `(${role("admin")}) && @request.body.name:isset = false && @request.body.message:isset = false && @request.body.email:isset = false`,
        deleteRule: role("admin"),
        fields: [
          { type: "text", name: "name", required: true, max: 120, presentable: true },
          { type: "text", name: "semester", required: true, max: 40 },
          { type: "text", name: "batch", required: true, max: 40 },
          { type: "email", name: "email", required: true },
          { type: "text", name: "phone", max: 30 },
          {
            type: "select",
            name: "category",
            required: true,
            maxSelect: 1,
            values: [
              "Guidance & mentoring",
              "Internship",
              "Career & placement",
              "Higher studies & growth",
              "Information",
              "Seminar or talk request",
              "Other",
            ],
          },
          { type: "text", name: "interests", max: 400 },
          { type: "text", name: "message", required: true, max: 3000 },
          { type: "bool", name: "consent" },
          { type: "select", name: "status", maxSelect: 1, values: ["New", "In progress", "Answered", "Closed"] },
          { type: "text", name: "handled_by", max: 120 },
          { type: "text", name: "follow_up", max: 3000 },
          { type: "bool", name: "notified" },
          { type: "text", name: "ip", max: 64, hidden: true },
          { type: "autodate", name: "created", onCreate: true, onUpdate: false },
          { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
        ],
        indexes: ["CREATE INDEX idx_enquiries_ip_created ON enquiries (ip, created)"],
      })
    );
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId("enquiries"));
    } catch (_) {}
  }
);
