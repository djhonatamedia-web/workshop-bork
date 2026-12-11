// POST /inscrever — grava o contato na lista do Brevo do material pedido.
// Chave: secret BREVO_API_KEY no Cloudflare Pages (nunca no código).
// IDs das listas: preencher LISTAS quando o Djhonata mandar (Brevo > Contatos > Listas, coluna ID).
// Sem chave em ambiente local (localhost), responde ok para dar para testar o fluxo.

const LISTAS = {
  cfm: 2,          // "Blog - Checklist CFM"
  campanha: 3,     // "Blog - Checklist 1ª campanha"
};

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const limpar = (s, max) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);

async function criarContato(chave, email, listId, atributos) {
  return fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: { 'api-key': chave, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, listIds: [listId], updateEnabled: true, attributes: atributos }),
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, erro: 'formato' }, 400); }

  // Honeypot: robô preenche o campo escondido. Responde ok e não grava nada.
  if (body.site) return json({ ok: true });

  const email = limpar(body.email, 120).toLowerCase();
  const nome = limpar(body.nome, 60);
  const material = limpar(body.material, 20);
  const origem = limpar(body.origem, 100);
  const trilha = limpar(body.trilha, 40);
  if (!EMAIL_OK.test(email)) return json({ ok: false, erro: 'email' }, 400);
  if (!(material in LISTAS)) return json({ ok: false, erro: 'material' }, 400);

  const local = new URL(request.url).hostname === 'localhost' || new URL(request.url).hostname === '127.0.0.1';
  const listId = Number(env[`BREVO_LISTA_${material.toUpperCase()}`] || LISTAS[material]);
  if (!env.BREVO_API_KEY || !listId) {
    if (local) return json({ ok: true, teste: true });
    console.error('inscrever: BREVO_API_KEY ou ID da lista ausente', material);
    return json({ ok: false, erro: 'config' }, 503);
  }

  const ORIGEM = [material, origem, trilha].filter(Boolean).join(' | ');
  // O atributo de nome muda com o idioma da conta Brevo (FIRSTNAME ou NOME).
  // Tenta os dois; se nenhum existir, grava só com a origem, e por último sem atributos.
  const tentativas = [
    nome ? { ORIGEM, NOME: nome } : null, // conta em português: atributo NOME (confirmado em 11/12/2026)
    nome ? { ORIGEM, FIRSTNAME: nome } : null,
    { ORIGEM },
    {},
  ].filter(Boolean);

  let ultimo = '';
  for (const atributos of tentativas) {
    const r = await criarContato(env.BREVO_API_KEY, email, listId, atributos);
    if (r.ok) return json({ ok: true });
    ultimo = `${r.status} ${await r.text()}`;
    if (r.status !== 400) break; // 401/429/5xx: não adianta trocar os atributos
  }
  console.error('inscrever: Brevo recusou', ultimo.slice(0, 300));
  return json({ ok: false, erro: 'brevo' }, 502);
}

export const onRequest = () => json({ ok: false, erro: 'metodo' }, 405);
