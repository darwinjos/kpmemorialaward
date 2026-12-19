/// <reference path="../pb_data/types.d.ts" />
// POST /api/enquiry: the website's Contact us form.
// Cloudflare Access lets only this one path through without a sign-in (see README, "Contact us form").
// Environment (set in Container Manager, never in git):
//   TURNSTILE_SECRET   secret key of the Cloudflare Turnstile widget (spam test; required)
//   ENQUIRY_NOTIFY_TO  comma-separated addresses that get an email for each new enquiry (the trust's Gmail)
// Every current trustee in the Trustees register (with an email and no "ceased on" date) gets a copy by Bcc.
// Email goes out through the SMTP server set in PocketBase > Settings > Mail.

routerAdd("POST", "/api/enquiry", (e) => {
  const CATEGORIES = [
    "Guidance & mentoring", "Internship", "Career & placement", "Higher studies & growth",
    "Information", "Seminar or talk request", "Other",
  ];
  const body = e.requestInfo().body || {};
  const str = (k, max) => String(body[k] == null ? "" : body[k]).replace(/\s+/g, (m) => (k === "message" || k === "interests" ? m : " ")).trim().slice(0, max);

  // a field people can't see: bots fill it in
  if (str("website", 200)) return e.json(200, { ok: true });

  const f = {
    name: str("name", 120),
    semester: str("semester", 40),
    batch: str("batch", 40),
    email: str("email", 200).toLowerCase(),
    phone: str("phone", 30),
    category: str("category", 60),
    interests: str("interests", 400),
    message: str("message", 3000),
  };
  if (!f.name || !f.semester || !f.batch || !f.email || !f.message) throw new BadRequestError("Please fill in every field marked *.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) throw new BadRequestError("Please check your email address.");
  if (!CATEGORIES.includes(f.category)) throw new BadRequestError("Please choose what your request is about.");
  if (body.consent !== true) throw new BadRequestError("Please tick the box to let the alumni contact you.");

  const ip = e.realIP();

  // spam test (Cloudflare Turnstile)
  const secret = $os.getenv("TURNSTILE_SECRET");
  if (!secret) throw new BadRequestError("The form isn't set up yet. Please try again later.");
  const check = $http.send({
    url: $os.getenv("TURNSTILE_VERIFY_URL") || "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret: secret, response: String(body.token || ""), remoteip: ip }),
    timeout: 15,
  });
  if (!check.json || check.json.success !== true) throw new BadRequestError("The spam check didn't pass. Please reload the page and try again.");

  // at most 5 enquiries a day from one address
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString().replace("T", " ");
  const recent = e.app.findRecordsByFilter("enquiries", "ip = {:ip} && created > {:since}", "", 6, 0, { ip: ip, since: since });
  if (recent.length >= 5) throw new TooManyRequestsError("We've received several requests from you today. Please try again tomorrow.");

  const rec = new Record(e.app.findCollectionByNameOrId("enquiries"));
  for (const k in f) rec.set(k, f[k]);
  rec.set("consent", true);
  rec.set("status", "New");
  rec.set("ip", ip);
  e.app.save(rec);

  // tell the alumni (a failed email never loses the enquiry: it is already saved)
  const to = String($os.getenv("ENQUIRY_NOTIFY_TO") || "").split(",").map((s) => s.trim()).filter((s) => s);
  let bcc = [];
  try {
    bcc = e.app.findRecordsByFilter("trustees", "email != '' && ceased_on = ''", "", 100, 0)
      .map((t) => String(t.get("email")).trim().toLowerCase())
      .filter((a, i, all) => a && all.indexOf(a) === i && !to.map((x) => x.toLowerCase()).includes(a));
  } catch (err) {
    e.app.logger().error("enquiry: couldn't read trustees", "error", String(err));
  }
  if (to.length) {
    try {
      const meta = e.app.settings().meta;
      const lines = [
        "A student has sent a request through kpmemorialaward.com.",
        "",
        "About:     " + f.category,
        "Name:      " + f.name,
        "Semester:  " + f.semester,
        "Batch:     " + f.batch,
        "Email:     " + f.email,
        "Phone:     " + (f.phone || "-"),
        "Interests: " + (f.interests || "-"),
        "",
        "Request:",
        f.message,
        "",
        "Reply to this email to answer the student directly.",
        "Mark it answered in the portal: https://portal.kpmemorialaward.com/#enquiries",
      ];
      e.app.newMailClient().send(new MailerMessage({
        from: { address: meta.senderAddress, name: meta.senderName || "KP Memorial Award" },
        to: to.map((a) => ({ address: a })),
        bcc: bcc.map((a) => ({ address: a })),
        subject: "[KP enquiry] " + f.category + ": " + f.name + " (" + f.semester + ", " + f.batch + ")",
        text: lines.join("\n"),
        html: "<pre style=\"font:14px/1.5 sans-serif;white-space:pre-wrap\">" + lines.join("\n").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])) + "</pre>",
        headers: { "Reply-To": f.email },
      }));
      rec.set("notified", true);
      e.app.save(rec);
      console.log("enquiry " + rec.id + ": alert emailed to " + to.length + " address(es), " + bcc.length + " trustee(s) by Bcc");
    } catch (err) {
      e.app.logger().error("enquiry email failed", "error", String(err), "id", rec.id);
      console.log("enquiry " + rec.id + ": ALERT EMAIL FAILED: " + String(err));
    }
  } else {
    console.log("enquiry " + rec.id + ": no alert sent, ENQUIRY_NOTIFY_TO is not set");
  }

  return e.json(200, { ok: true });
});
