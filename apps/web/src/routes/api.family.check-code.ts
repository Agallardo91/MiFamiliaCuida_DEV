import { json, withApi, readJsonBody, apiError } from '@/lib/api.server';
import pocketbaseAdmin from '@/lib/pocketbase-client.server';

// public-route: validates a family join code before sign-in, so an unauthenticated
// visitor can confirm their code is real before creating an account. Returns only
// whether the code maps to a family — no family records or member data are exposed.
export const action = withApi(async ({ request }) => {
	const { code } = await readJsonBody<{ code?: string }>(request);
	const trimmed = String(code ?? '').trim();

	if (trimmed.length < 24) {
		return apiError(422, 'El código es demasiado corto.');
	}

	const result = await pocketbaseAdmin.listRecords('care_families', {
		filter: pocketbaseAdmin.filter('join_code = {:code}', { code: trimmed }),
		perPage: 1,
	});

	return json({ valid: result.items.length > 0 });
});
