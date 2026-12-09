/// <reference path="../pb_data/types.d.ts" />

// care_joins.code was declared `hidden: true`, which makes PocketBase strip it
// from write requests by non-superusers. That broke the family-join flow: a
// regular user submitted a valid code, but it never reached the record, so the
// create hook rejected every join with "El código familiar no es válido."
// care_joins has null list/view rules (nobody but superusers can read it), so
// the code cannot leak through the API — hiding it was unnecessary. Make the
// field writable by regular users.
migrate(
	(app) => {
		const collection = app.findCollectionByNameOrId('care_joins');
		const field = collection.fields.getByName('code');
		field.hidden = false;
		app.save(collection);
	},
	(app) => {
		const collection = app.findCollectionByNameOrId('care_joins');
		const field = collection.fields.getByName('code');
		field.hidden = true;
		app.save(collection);
	},
);
