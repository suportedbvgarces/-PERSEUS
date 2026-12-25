// Cliente do PERSEUS: dados no banco Neon (nuvem), via /api/perseus.
const token = () => localStorage.getItem('perseus_token') || '';

async function call(action, entity, body) {
  const params = new URLSearchParams({ action });
  if (entity) params.set('entity', entity);
  const res = await fetch(`/api/perseus?${params}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro ao comunicar com o servidor.');
  return data;
}

export const authApi = {
  status: () => call('status'),
  setup: (data) => call('setup', null, data),
  login: (data) => call('login', null, data),
};

export const base44 = {
  entities: new Proxy({}, {
    get: (_, entityName) => ({
      list: () => call('list', entityName),
      get: async (id) => (await call('list', entityName)).find((i) => i.id === id) || null,
      create: (data) => call('create', entityName, data),
      update: (id, data) => call('update', entityName, { id, data }),
      delete: (id) => call('delete', entityName, { id }),
    }),
  }),
};
