/// <reference path="../pb_data/types.d.ts" />
// A donor who appears in the Accounts ledger can't be deleted, so no receipt loses its donor.

onRecordDelete((e) => {
  const used = e.app.findRecordsByFilter("ledger", "donor = {:id}", "", 1, 0, { id: e.record.id });
  if (used.length) {
    throw new BadRequestError(
      "This donor is linked to entries in Accounts, so it can't be deleted. Edit the donor instead."
    );
  }
  e.next();
}, "donors");
