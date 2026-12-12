/// <reference path="../pb_data/types.d.ts" />
// Split the media library into two sections:
//   "Standard formats" = reusable material (logo, certificate and banner templates, letterhead, brochures)
//   "Events"           = photos, videos and one-time material made for a particular event or year

const EVENT_KINDS = ["Photo", "Video", "Press coverage", "Press release", "Social media post", "Advertisement", "Poster / flyer"];

migrate(
  (app) => {
    const media = app.findCollectionByNameOrId("media");
    media.fields.add(new SelectField({ name: "section", required: true, maxSelect: 1, values: ["Standard formats", "Events"] }));
    media.fields.add(new TextField({ name: "event", max: 150 }));
    app.save(media);

    for (const r of app.findAllRecords("media")) {
      const kind = r.getString("kind");
      r.set("section", EVENT_KINDS.includes(kind) ? "Events" : "Standard formats");
      if (EVENT_KINDS.includes(kind) && !r.getString("event")) {
        const used = r.getString("used_on").slice(0, 4);
        r.set("event", used ? `KP Memorial Award ${used}` : "");
      }
      app.save(r);
    }
  },
  (app) => {
    const media = app.findCollectionByNameOrId("media");
    media.fields.removeByName("section");
    media.fields.removeByName("event");
    app.save(media);
  }
);
