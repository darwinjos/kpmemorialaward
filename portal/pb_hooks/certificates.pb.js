/// <reference path="../pb_data/types.d.ts" />
// Certificate numbers for the KP Memorial Awards.
//
// When a High Flyer or High Runner award is added in the portal, it gets the next number
// for that year and award: KP + year + HF/HR + two digits, e.g. KP2026HF01, KP2026HR01.
// A number typed in by hand (for an older certificate) is kept if it is free.
// Once a record has a number, its year and award can't be changed, so the number always
// matches what is printed. Hooks run in their own sandbox, so the helpers live inside them.

onRecordCreate((e) => {
  const CODES = { "High Flyer": "HF", "High Runner": "HR" };
  const code = CODES[e.record.getString("award")];
  if (code && !e.record.getString("certificate_no")) {
    const prefix = "KP" + e.record.getInt("year") + code;
    const taken = e.app.findRecordsByFilter("awards", "certificate_no ~ {:p}", "", 1000, 0, { p: prefix + "%" });
    let next = 1;
    for (const r of taken) {
      const n = parseInt(r.getString("certificate_no").slice(prefix.length), 10);
      if (n >= next) next = n + 1;
    }
    e.record.set("certificate_no", prefix + String(next).padStart(2, "0"));
  }
  e.next();
}, "awards");

onRecordUpdate((e) => {
  const old = e.record.original();
  if (old.getString("certificate_no")) {
    if (e.record.getInt("year") !== old.getInt("year") || e.record.getString("award") !== old.getString("award")) {
      throw new BadRequestError(
        "This award already has certificate " + old.getString("certificate_no") +
          ". Its year and award can't change. Mark it cancelled and add a new award instead."
      );
    }
  }
  e.next();
}, "awards");
