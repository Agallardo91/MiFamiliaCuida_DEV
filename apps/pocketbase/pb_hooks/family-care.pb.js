/// <reference path="../pb_data/types.d.ts" />

// On a care_joins create, look up the family by the submitted join code and add
// the joining user to its members (if they aren't already the owner or a
// member). care_joins has null list/view rules, so the code is never exposed.
onRecordCreateRequest((e) => {
	const code = e.record.getString('code');
	if (!code) {
		throw new BadRequestError('El código familiar no es válido.');
	}

	const families = e.app.findRecordsByFilter(
		'care_families',
		'join_code = {:code}',
		'',
		1,
		0,
		{ code },
	);
	if (families.length === 0) {
		throw new BadRequestError('El código familiar no es válido.');
	}
	const family = families[0];

	const members = family.getStringSlice('members');
	if (members.indexOf(e.auth.id) < 0 && family.getString('owner') !== e.auth.id) {
		members.push(e.auth.id);
		family.set('members', members);
		e.app.save(family);
	}
	e.next();
}, 'care_joins');
