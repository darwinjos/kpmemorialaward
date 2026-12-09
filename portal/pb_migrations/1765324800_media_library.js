/// <reference path="../pb_data/types.d.ts" />
// KP Memorial Trust portal: media library for logos, brochures, posters,
// certificate templates, social posts, press coverage and other print or digital material.

const role = (...roles) => roles.map((r) => `@request.auth.role = "${r}"`).join(" || ");
const MB = 1024 * 1024;

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    app.save(
      new Collection({
        type: "base",
        name: "media",
        // Everyone with a portal account can see and download the material.
        listRule: role("admin", "trustee", "auditor", "council"),
        viewRule: role("admin", "trustee", "auditor", "council"),
        createRule: `(${role("admin", "trustee", "council")}) && @request.body.uploaded_by = @request.auth.id`,
        updateRule: role("admin"),
        deleteRule: role("admin"),
        fields: [
          { type: "text", name: "title", required: true, max: 200, presentable: true },
          {
            type: "select",
            name: "kind",
            required: true,
            maxSelect: 1,
            values: [
              "Logo & brand",
              "Brochure",
              "Poster / flyer",
              "Banner / standee",
              "Certificate template",
              "Letterhead & stationery",
              "Social media post",
              "Advertisement",
              "Press release",
              "Press coverage",
              "Photo",
              "Video",
              "Other",
            ],
          },
          { type: "select", name: "medium", maxSelect: 1, values: ["Print", "Digital", "Print & digital"] },
          { type: "select", name: "status", maxSelect: 1, values: ["Draft", "Approved", "Retired"] },
          { type: "text", name: "version", max: 40 },
          { type: "date", name: "used_on" },
          { type: "text", name: "where_used", max: 300 },
          { type: "file", name: "files", required: true, maxSelect: 20, maxSize: 95 * MB, protected: true }, // Cloudflare Free caps one upload at 100 MB
          { type: "relation", name: "uploaded_by", collectionId: users.id, maxSelect: 1 },
          { type: "text", name: "notes", max: 2000 },
          { type: "autodate", name: "created", onCreate: true, onUpdate: false },
          { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
        ],
      })
    );
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId("media"));
    } catch (_) {}
  }
);
