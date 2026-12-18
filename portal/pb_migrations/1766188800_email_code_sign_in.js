/// <reference path="../pb_data/types.d.ts" />
// Trustees sign in to the portal with their PocketBase account alone, without Cloudflare Access:
// - an emailed one-time code (OTP, 6 digits, valid 10 minutes) is the default way in;
// - password sign-in stays, and "Forgot password?" mails a link back to the portal page
//   (not to the /_/ dashboard, which stays admin-only behind Cloudflare Access);
// - the built-in rate limiter is switched on, because the sign-in page is now open to the internet.
// Mail goes out through the SMTP settings in the dashboard (Settings > Mail settings).

const OTP_SUBJECT = "Your KP Memorial Trust portal sign-in code";
const OTP_BODY = `<p>Hello,</p>
<p>Your code to sign in to the KP Memorial Trust portal is:</p>
<p style="font-size:24px;font-weight:bold;letter-spacing:4px">{OTP}</p>
<p>It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p>
<p>KP Memorial Trust<br>{APP_URL}</p>`;

const RESET_SUBJECT = "Set a new password for the KP Memorial Trust portal";
const RESET_BODY = `<p>Hello,</p>
<p>Click the link below to set a new password for the KP Memorial Trust portal.</p>
<p><a class="btn" href="{APP_URL}/?reset={TOKEN}" target="_blank" rel="noopener">Set a new password</a></p>
<p>If you didn't ask for this, you can ignore this email. You can always sign in with an emailed code instead.</p>
<p>KP Memorial Trust<br>{APP_URL}</p>`;

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.otp.enabled = true;
    users.otp.duration = 600;
    users.otp.length = 6;
    users.otp.emailTemplate.subject = OTP_SUBJECT;
    users.otp.emailTemplate.body = OTP_BODY;
    users.resetPasswordTemplate.subject = RESET_SUBJECT;
    users.resetPasswordTemplate.body = RESET_BODY;
    app.save(users);

    const settings = app.settings();
    settings.rateLimits.enabled = true;
    app.save(settings);
  },
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.otp.enabled = false;
    app.save(users);
  }
);
