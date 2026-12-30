import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';

const sql = neon(process.env.DATABASE_URL);
const SECRET = process.env.PGPASSWORD || process.env.DATABASE_URL;
const ENTITIES = ['ActivityLog','Checklist','Client','Contract','Document','Employee','FinanceEntry','Manual','MarketingCampaign','Order','Product','StockMovement','CalculoComerciante','ContabilidadeRegistro'];

async function ensure() {
  await sql`CREATE TABLE IF NOT EXISTS perseus_users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), full_name text NOT NULL, email text UNIQUE NOT NULL, password_hash text NOT NULL, role text NOT NULL DEFAULT 'operador', created_date timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS perseus_records (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity text NOT NULL, data jsonb NOT NULL DEFAULT '{}'::jsonb, created_date timestamptz NOT NULL DEFAULT now(), updated_date timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE INDEX IF NOT EXISTS perseus_records_entity_idx ON perseus_records(entity, created_date DESC)`;
}
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
const verify = (pw, stored) => { const [salt, h] = stored.split(':'); return crypto.timingSafeEqual(Buffer.from(h, 'hex'), crypto.scryptSync(pw, salt, 64)); };
const sign = (payload) => { const body = Buffer.from(JSON.stringify(payload)).toString('base64url'); const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url'); return `${body}.${sig}`; };
const auth = (req) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const [body, sig] = token.split('.');
  if (!body || crypto.createHmac('sha256', SECRET).update(body).digest('base64url') !== sig) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  return payload.exp > Date.now() ? payload : null;
};
const pub = (u) => ({ id: u.id, full_name: u.full_name, email: u.email, role: u.role, created_date: u.created_date });

export default async function handler(req, res) {
  try {
    await ensure();
    const { action, entity } = req.query;
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (action === 'status') {
      const [{ count }] = await sql`SELECT count(*)::int AS count FROM perseus_users`;
      return res.json({ needsSetup: count === 0 });
    }
    if (action === 'setup' && req.method === 'POST') {
      const [{ count }] = await sql`SELECT count(*)::int AS count FROM perseus_users`;
      if (count > 0) return res.status(403).json({ error: 'Administrador já criado. Faça login.' });
      const { full_name, email, password } = body;
      if (!full_name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Informe nome, e-mail e senha com pelo menos 6 caracteres.' });
      const [user] = await sql`INSERT INTO perseus_users (full_name, email, password_hash, role) VALUES (${full_name}, ${email.toLowerCase()}, ${hash(password)}, 'administrador') RETURNING *`;
      return res.json({ token: sign({ ...pub(user), exp: Date.now() + 7 * 864e5 }), user: pub(user) });
    }
    if (action === 'login' && req.method === 'POST') {
      const [user] = await sql`SELECT * FROM perseus_users WHERE email = ${String(body.email || '').toLowerCase()}`;
      if (!user || !verify(String(body.password || ''), user.password_hash)) return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      return res.json({ token: sign({ ...pub(user), exp: Date.now() + 7 * 864e5 }), user: pub(user) });
    }
    const me = auth(req);
    if (!me) return res.status(401).json({ error: 'Sessão expirada. Faça login novamente.' });
    if (entity === 'User' && action === 'list') {
      const users = await sql`SELECT id, full_name, email, role, created_date FROM perseus_users ORDER BY created_date DESC`;
      return res.json(users);
    }
    if (!ENTITIES.includes(entity)) return res.status(400).json({ error: 'Entidade inválida.' });
    if (action === 'list') {
      const rows = await sql`SELECT id, data, created_date, updated_date FROM perseus_records WHERE entity = ${entity} ORDER BY created_date DESC LIMIT 1000`;
      return res.json(rows.map(r => ({ ...r.data, id: r.id, created_date: r.created_date, updated_date: r.updated_date })));
    }
    if (action === 'create' && req.method === 'POST') {
      const { id, created_date, updated_date, ...data } = body;
      const [row] = await sql`INSERT INTO perseus_records (entity, data) VALUES (${entity}, ${JSON.stringify(data)}::jsonb) RETURNING id, data, created_date, updated_date`;
      return res.json({ ...row.data, id: row.id, created_date: row.created_date, updated_date: row.updated_date });
    }
    if (action === 'update' && req.method === 'POST') {
      const { id, data } = body;
      const [row] = await sql`UPDATE perseus_records SET data = data || ${JSON.stringify(data)}::jsonb, updated_date = now() WHERE id = ${id} AND entity = ${entity} RETURNING id, data, created_date, updated_date`;
      if (!row) return res.status(404).json({ error: 'Registro não encontrado.' });
      return res.json({ ...row.data, id: row.id, created_date: row.created_date, updated_date: row.updated_date });
    }
    if (action === 'delete' && req.method === 'POST') {
      await sql`DELETE FROM perseus_records WHERE id = ${body.id} AND entity = ${entity}`;
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'Ação inválida.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro no servidor. Tente novamente.' });
  }
}
