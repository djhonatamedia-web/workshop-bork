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

// Sem JavaScript o navegador manda o formulário comum: em vez de JSON, a resposta é uma página.
const ERROS = { email: 'Esse e-mail não parece válido.', aceite: 'Faltou marcar a caixinha de aceite.', material: 'Faltou escolher o checklist.' };
const paginaErro = (erro, status) => new Response(`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Não deu certo</title><body style="background:#07090d;color:#f4f6fa;font:18px/1.6 system-ui;padding:48px 20px;max-width:560px;margin:auto"><h1>Não deu certo.</h1><p>${ERROS[erro] || 'Não consegui enviar agora. Tenta de novo em um minuto.'}</p><p><a style="color:#fb7185" href="javascript:history.back()">Voltar e tentar de novo</a></p></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function onRequestPost(ctx) {
  if ((ctx.request.headers.get('content-type') || '').includes('application/json')) {
    let body;
    try { body = await ctx.request.json(); } catch { return json({ ok: false, erro: 'formato' }, 400); }
    return inscrever(body, ctx);
  }
  let body;
  try { body = Object.fromEntries(await ctx.request.formData()); } catch { return paginaErro('formato', 400); }
  if (!body.aceite) return paginaErro('aceite', 400);
  const r = await inscrever(body, ctx);
  if (!r.ok) return paginaErro((await r.json()).erro, r.status);
  return new Response(null, { status: 303, headers: { Location: `/obrigado/?m=${encodeURIComponent(limpar(body.material, 20))}`, 'Cache-Control': 'no-store' } });
}

async function inscrever(body, { request, env }) {
  if (!body || typeof body !== 'object') return json({ ok: false, erro: 'formato' }, 400);

  // Honeypot: robô preenche o campo escondido. Responde ok e não grava nada.
  if (body.site) return json({ ok: true });

  const email = limpar(body.email, 120).toLowerCase();
  const nome = limpar(body.nome, 60);
  const material = limpar(body.material, 20);
  const origem = limpar(body.origem, 100);
  const trilha = limpar(body.trilha, 40);
  if (!EMAIL_OK.test(email)) return json({ ok: false, erro: 'email' }, 400);
  if (!Object.hasOwn(LISTAS, material)) return json({ ok: false, erro: 'material' }, 400);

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
