#!/usr/bin/env node
// Gera as páginas orgânicas do site a partir de blog-fonte/:
//   /index.html (home), /sobre/, /404.html, /blog/, /blog/<trilha>/, /blog/<slug>/, /sitemap.xml
// Uso: node blog-fonte/gerar.js            (a partir da raiz do repo)
//      ARTIGOS_DIR=/outra/pasta node ...   (para testar com artigos de fora)
// Artigo com `status: rascunho` sai com noindex, faixa de aviso, fora das listas e do sitemap.
// Arquivos em artigos/ que começam com "_" são ignorados (ex.: _modelo.md).

const fs = require('fs');
const path = require('path');
const C = require('./config');
const P = require('./paginas');
const M = require('./materiais');
if (!process.env.ARTIGOS_DIR) require('./capas'); // gera/atualiza as capas antes das páginas

const RAIZ = path.resolve(__dirname, '..');
const ARTIGOS_DIR = process.env.ARTIGOS_DIR || path.join(__dirname, 'artigos');
const HOJE = new Date().toISOString().slice(0, 10);

// ---------- utilidades ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => C.URL + p;
const jsonld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj, null, 2).replace(/</g, '\\u003c')}</script>`;
const dataBR = (iso) => { const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const dataCurta = (iso) => { const [a, m, d] = iso.split('-'); return `${+d} ${MESES[+m - 1]} ${a}`; };
const slugify = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const capaDe = (a) => `/assets/capas/${a.slug}.png`;
const capaTrilha = (id) => `/assets/capas/trilha-${id}.png`;
// Versão no endereço do CSS/JS: muda quando o arquivo muda. Sem isso, o navegador mistura página nova
// com estilo e script antigos (cache de 4h) e o formulário quebra.
const versao = (p) => `${p}?v=${require('crypto').createHash('md5').update(fs.readFileSync(path.join(RAIZ, p), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)}`;
const temArquivo = (p) => fs.existsSync(path.join(RAIZ, p));
const contarPalavras = (s) => s.trim().split(/\s+/).filter(Boolean).length;

function escrever(rel, html) {
  const destino = path.join(RAIZ, rel);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html);
  gerados.push(rel);
}
const gerados = [];

function linkWhats(texto) {
  return `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(texto)}`;
}
function linkWhatsTexto(texto) {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}
function linkCurso(campanha, posicao) {
  const q = new URLSearchParams({ utm_source: 'blog', utm_medium: 'organico', utm_campaign: campanha });
  if (posicao) q.set('utm_content', posicao);
  return `${C.CURSO.url}?${q}`;
}

// ---------- markdown mínimo ----------
function inline(t) {
  let s = esc(t);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => {
    const externo = /^https?:\/\//.test(url) && !url.startsWith(C.URL);
    return `<a href="${url}"${externo ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
  });
  return s;
}

function markdown(md) {
  const linhas = md.replace(/\r/g, '').split('\n');
  const out = [];
  const titulos = []; // {nivel, texto}
  let i = 0;
  while (i < linhas.length) {
    const l = linhas[i];
    if (!l.trim()) { i++; continue; }
    let m;
    // [[youtube:ID]] numa linha sozinha vira o vídeo incorporado (sem cookie até dar play)
    if ((m = l.trim().match(/^\[\[youtube:([\w-]{11})\]\]$/))) {
      out.push(`<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Vídeo do canal" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`);
      i++; continue;
    }
    if ((m = l.match(/^(#{2,3})\s+(.*)$/))) {
      const nivel = m[1].length;
      titulos.push({ nivel, texto: m[2].trim(), pos: out.length });
      out.push(`<h${nivel}>${inline(m[2].trim())}</h${nivel}>`);
      i++; continue;
    }
    if (/^\s*[-*]\s+/.test(l)) {
      const itens = [];
      while (i < linhas.length && /^\s*[-*]\s+/.test(linhas[i])) itens.push(linhas[i++].replace(/^\s*[-*]\s+/, ''));
      out.push('<ul>' + itens.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>');
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(l)) {
      const itens = [];
      // item numerado + sublista opcional (linhas "   - " recuadas logo abaixo)
      while (i < linhas.length && /^\s*\d+[.)]\s+/.test(linhas[i])) {
        const item = { txt: linhas[i++].replace(/^\s*\d+[.)]\s+/, ''), sub: [] };
        while (i < linhas.length && /^\s{2,}[-*]\s+/.test(linhas[i])) item.sub.push(linhas[i++].replace(/^\s+[-*]\s+/, ''));
        itens.push(item);
      }
      out.push('<ol>' + itens.map((x) => `<li>${inline(x.txt)}${x.sub.length ? '<ul>' + x.sub.map((y) => `<li>${inline(y)}</li>`).join('') + '</ul>' : ''}</li>`).join('') + '</ol>');
      continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < linhas.length && /^>\s?/.test(linhas[i])) q.push(linhas[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(q.join(' '))}</p></blockquote>`);
      continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < linhas.length && /^\|/.test(linhas[i])) rows.push(linhas[i++]);
      const cel = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const cab = cel(rows[0]);
      const corpo = rows.slice(2).map(cel);
      out.push('<table><thead><tr>' + cab.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' +
        corpo.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>');
      continue;
    }
    const par = [];
    while (i < linhas.length && linhas[i].trim() && !/^(#{2,3}\s|\s*[-*]\s|\s*\d+[.)]\s|>|\|)/.test(linhas[i])) par.push(linhas[i++].trim());
    out.push(`<p>${inline(par.join('\n')).replace(/\\\n/g, '<br />').replace(/\n/g, ' ')}</p>`);
  }
  return { html: out.join('\n'), titulos, blocos: out };
}

// FAQ: dentro de "## Perguntas frequentes", cada "### pergunta" + parágrafos viram FAQPage.
function extrairFaq(md) {
  const sec = md.split(/^## /m).find((s) => /^perguntas frequentes/i.test(s));
  if (!sec) return [];
  return sec.split(/^### /m).slice(1).map((bloco) => {
    const [q, ...resto] = bloco.split('\n');
    const texto = resto.join(' ').replace(/\s+/g, ' ').replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
    return { q: q.trim(), a: texto };
  }).filter((x) => x.q && x.a);
}

// ---------- leitura dos artigos ----------
function lerArtigo(arquivo) {
  const bruto = fs.readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, '');
  const m = bruto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${arquivo}: falta o cabeçalho entre --- e ---`);
  const meta = {};
  for (const linha of m[1].split(/\r?\n/)) {
    const k = linha.match(/^(\w+):\s*(.*)$/);
    if (k) meta[k[1]] = k[2].trim().replace(/^"(.*)"$/, '$1');
  }
  const obrig = ['titulo', 'slug', 'trilha', 'descricao', 'resposta', 'publicado', 'status'];
  for (const k of obrig) if (!meta[k]) throw new Error(`${path.basename(arquivo)}: campo obrigatório "${k}" vazio`);
  if (!C.TRILHAS[meta.trilha]) throw new Error(`${path.basename(arquivo)}: trilha "${meta.trilha}" não existe em config.js`);
  if (!/^[a-z0-9-]+$/.test(meta.slug)) throw new Error(`${path.basename(arquivo)}: slug só com a-z, 0-9 e hífen`);
  if (!['rascunho', 'publicado'].includes(meta.status)) throw new Error(`${path.basename(arquivo)}: status deve ser rascunho ou publicado`);
  meta.atualizado = meta.atualizado || meta.publicado;
  const palavrasResposta = contarPalavras(meta.resposta);
  if (palavrasResposta < 35 || palavrasResposta > 70) {
    console.warn(`  ⚠ ${meta.slug}: resposta direta com ${palavrasResposta} palavras (alvo: 40–60)`);
  }
  const corpo = m[2].replace(/<!--[\s\S]*?-->/g, '');
  const minutos = Math.max(1, Math.round(contarPalavras(meta.resposta + ' ' + corpo) / 200));
  return { ...meta, corpo, minutos, arquivo };
}

function carregarArtigos() {
  if (!fs.existsSync(ARTIGOS_DIR)) return [];
  const lista = fs.readdirSync(ARTIGOS_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => lerArtigo(path.join(ARTIGOS_DIR, f)));
  const slugs = new Set();
  for (const a of lista) {
    if (slugs.has(a.slug)) throw new Error(`slug repetido: ${a.slug}`);
    if (C.TRILHAS[a.slug]) throw new Error(`slug ${a.slug} colide com uma trilha`);
    slugs.add(a.slug);
  }
  return lista.sort((a, b) => b.publicado.localeCompare(a.publicado));
}

// ---------- layout ----------
const PESSOA = {
  '@type': 'Person',
  '@id': `${C.URL}/sobre/#pessoa`,
  name: C.NOME,
  jobTitle: C.CARGO,
  url: `${C.URL}/sobre/`,
  image: abs(C.FOTO),
  sameAs: Object.values(C.REDES),
};

function layout({ titulo, tituloSeo, descricao, caminho, conteudo, schema = [], noindex = false, tipo = 'pagina', trilha = '', ogTipo = 'website', menuAtivo = '', faixa = '', imagem = '' }) {
  const canonical = caminho ? abs(caminho) : '';
  const tituloCompleto = titulo.includes(C.NOME) || (titulo + ' · ' + C.NOME).length > 62 ? titulo : `${titulo} · ${C.NOME}`;
  const menu = [['/blog/', 'Blog'], ['/sobre/', 'Sobre'], [C.CURSO.url, 'Curso']]
    .map(([h, t]) => `<a href="${h}"${menuAtivo === h ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(tituloSeo ? (tituloSeo + ' · ' + C.NOME).length > 62 ? tituloSeo : tituloSeo + ' · ' + C.NOME : tituloCompleto)}</title>
  <meta name="description" content="${esc(descricao)}" />
  ${noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow, max-image-preview:large" />'}
  ${canonical ? `<link rel="canonical" href="${canonical}" />` : ''}
  <meta name="theme-color" content="#07090d" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:type" content="${ogTipo}" />
  <meta property="og:title" content="${esc(titulo)}" />
  <meta property="og:description" content="${esc(descricao)}" />
  ${canonical ? `<meta property="og:url" content="${canonical}" />` : ''}
  <meta property="og:image" content="${abs(imagem || C.OG_IMAGEM)}" />
  ${imagem ? `<meta property="og:image:width" content="1200" />\n  <meta property="og:image:height" content="630" />\n  <meta property="og:image:alt" content="${esc(titulo)}" />` : ''}
  <meta property="og:site_name" content="${esc(C.NOME)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="${C.AVATAR}" />
  <link rel="stylesheet" href="${versao('/assets/site.css')}" />
  ${schema.map(jsonld).join('\n  ')}
</head>
<body data-tipo="${tipo}"${trilha ? ` data-trilha="${trilha}"` : ''}>
${faixa}
<header class="topbar">
  <div class="wrap">
    <a class="brand" href="/"><img class="avatar" src="${C.AVATAR}" width="32" height="32" alt="" />${esc(C.NOME)} <small>· ${esc(C.CARGO.toLowerCase())}</small></a>
    <nav class="menu" aria-label="Principal">${menu}</nav>
  </div>
</header>
<main>
${conteudo}
</main>
<footer>
  <div class="wrap">
    <div>© ${HOJE.slice(0, 4)} ${esc(C.NOME)}</div>
    <nav aria-label="Rodapé">
      <a href="/blog/">Blog</a>
      <a href="/sobre/">Sobre</a>
      <a href="/privacidade/">Privacidade</a>
      <a href="${C.CURSO.url}">Curso ${esc(C.CURSO.nome)}</a>
      <a href="${C.REDES.instagram}" target="_blank" rel="noopener">Instagram</a>
      <a href="${C.REDES.youtube}" target="_blank" rel="noopener">YouTube</a>
      <a href="${C.REDES.tiktok}" target="_blank" rel="noopener">TikTok</a>
    </nav>
  </div>
</footer>
<script src="${versao('/assets/site.js')}" defer></script>
</body>
</html>
`;
}

function cartaoArtigo(a) {
  return `<a class="card card-artigo" href="/blog/${a.slug}/">
        <img class="capa" src="${capaDe(a)}" width="1200" height="630" alt="Capa do artigo: ${esc(a.titulo)}" loading="lazy" />
        <h3>${esc(a.titulo)}</h3>
        <p>${esc(a.descricao)}</p>
        <span class="meta-card">${dataCurta(a.publicado)} · ${a.minutos} min de leitura</span>
      </a>`;
}

function listaOuVazio(artigos) {
  if (!artigos.length) return `<div class="vazio">Os primeiros artigos estão sendo escritos. Enquanto isso, tem conteúdo saindo no <a href="${C.REDES.instagram}" target="_blank" rel="noopener">Instagram</a> e no <a href="${C.REDES.youtube}" target="_blank" rel="noopener">YouTube</a>.</div>`;
  return `<div class="grade grade-2">${artigos.map(cartaoArtigo).join('\n')}</div>`;
}

function blocoRedes(titulo = 'Acompanhe o conteúdo nas redes') {
  return `<div class="card">
        <h3>${esc(titulo)}</h3>
        <p>Dicas de tráfego pago sem enrolação, no formato de cada rede.</p>
        <p style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px">
          <a class="btn btn-sec" href="${C.REDES.instagram}" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">Instagram</a>
          <a class="btn btn-sec" href="${C.REDES.youtube}" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">YouTube</a>
          <a class="btn btn-sec" href="${C.REDES.tiktok}" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">TikTok</a>
          <a class="btn btn-sec" href="${C.REDES.linkedin}" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">LinkedIn</a>
        </p>
      </div>`;
}

// ---------- páginas ----------
function paginaArtigo(a, publicados) {
  const trilha = C.TRILHAS[a.trilha];
  const { html: htmlBruto } = markdown(a.corpo);
  const idsUsados = new Set();
  const secoes = [];
  const html = htmlBruto.replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    let id = slugify(t) || 'secao'; while (idsUsados.has(id)) id += '-2'; idsUsados.add(id);
    secoes.push({ id, t }); return `<h2 id="${id}">${t}</h2>`;
  });
  const faq = extrairFaq(a.corpo);
  const rascunho = a.status === 'rascunho';
  const minutos = a.minutos;
  const caminho = `/blog/${a.slug}/`;

  const cta = trilha.cta === 'redes' ? '' : trilha.cta === 'curso'
    ? `<div class="card porta cta-artigo">
        <span class="tag">Curso</span>
        <h3 style="margin-top:8px">Cansou de apertar botão no Gerenciador torcendo pra dar certo?</h3>
        <p>No ${esc(C.CURSO.nome)} eu monto com você, na tela, campanha de WhatsApp, de cadastro, de vendas e de remarketing. Sem teoria de duas horas pra apertar três botões.</p>
        <a class="btn" href="${linkCurso(a.slug, 'fim')}" data-evento="CliqueCursoOrganico">Conhecer o curso</a>
      </div>`
    : `<div class="card porta cta-artigo">
        <span class="tag">Gestão de tráfego</span>
        <h3 style="margin-top:8px">Quer que eu dê uma olhada nos anúncios da sua clínica?</h3>
        <p>Me chama no WhatsApp e conta o que você anuncia hoje. Quem responde sou eu, não um robô com nome de gente.</p>
        <a class="btn" href="${linkWhats(`Oi, Djhonata! Li o artigo "${a.titulo}" no blog e quero conversar sobre os anúncios da minha clínica.`)}" target="_blank" rel="noopener" data-evento="ContatoOrganico">Falar no WhatsApp</a>
      </div>`;

  // Sugestões: primeiro a mesma trilha, depois a outra, até 3 (o mais recente primeiro).
  const outros = [
    ...publicados.filter((x) => x.trilha === a.trilha && x.slug !== a.slug),
    ...publicados.filter((x) => x.trilha !== a.trilha),
  ].slice(0, 3);
  // "Leia também" no meio do texto: antes do 3º H2 (ou do 2º, se o artigo for curto).
  const h2s = [...html.matchAll(/<h2[ >]/g)].map((m) => m.index);
  const ponto = h2s[2] ?? h2s[1];
  const leia = outros[0] && ponto !== undefined
    ? `<p class="leia-tambem"><span>Leia também</span><a href="/blog/${outros[0].slug}/">${esc(outros[0].titulo)}</a></p>\n`
    : '';
  // Chamada do curso no meio: só na trilha que leva ao curso, antes do último H2 (artigos com 4+ seções).
  const suave = a.curso_suave === 'sim';
  const pontoCurso = trilha.cta === 'curso' && h2s.length >= 4 ? h2s[h2s.length - 1] : undefined;
  const ctaMeio = pontoCurso === undefined ? '' : `<div class="cta-meio">
          <strong>${suave ? 'Ainda não decidiu por onde começar?' : 'Quer parar de anunciar no escuro?'}</strong>
          <p>${suave ? `Se o seu cliente está no Instagram, comece pelo Meta Ads. É isso que eu ensino no ${esc(C.CURSO.nome)}, na tela, sem enrolação.` : `No ${esc(C.CURSO.nome)} eu mostro, na tela, como montar e ajustar as suas campanhas sozinho. Sem teoria de duas horas pra apertar três botões.`}</p>
          <a href="${linkCurso(a.slug, 'meio')}" data-evento="CliqueCursoOrganico">${suave ? 'Ver o curso →' : 'Conhecer o curso →'}</a>
        </div>\n`;
  const insercoes = [[ponto, leia], [pontoCurso, ctaMeio]].filter(([p, t]) => p !== undefined && t).sort((x, y) => y[0] - x[0]);
  let htmlFinal = html;
  for (const [p, t] of insercoes) htmlFinal = htmlFinal.slice(0, p) + t + htmlFinal.slice(p);
  const sumario = secoes.length >= 4
    ? `<nav class="sumario" aria-label="Neste artigo"><span>Neste artigo</span><ol>${secoes.map((x) => `<li><a href="#${x.id}">${x.t}</a></li>`).join('')}</ol></nav>`
    : '';
  const urlArtigo = abs(caminho);
  const compartilhar = `<div class="compartilhar"><span>Compartilhe:</span>
          <a href="${linkWhatsTexto(a.titulo + ' ' + urlArtigo)}" target="_blank" rel="noopener">WhatsApp</a>
          <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(urlArtigo)}" target="_blank" rel="noopener">LinkedIn</a>
          <button type="button" data-copiar="${urlArtigo}">Copiar link</button>
        </div>`;
  const relacionados = outros.length
    ? `<div class="relacionados"><div class="eyebrow">Continue lendo</div><div class="grade">${outros.map(cartaoArtigo).join('\n')}</div></div>`
    : '';

  const migalhas = [['Início', '/'], ['Blog', '/blog/'], [trilha.nome, `/blog/${a.trilha}/`], [a.titulo, caminho]];
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${abs(caminho)}#artigo`,
      headline: a.titulo,
      description: a.descricao,
      abstract: a.resposta.replace(/\*\*/g, ''),
      inLanguage: 'pt-BR',
      datePublished: a.publicado,
      dateModified: a.atualizado,
      mainEntityOfPage: abs(caminho),
      image: abs(fs.existsSync(path.join(RAIZ, capaDe(a))) ? capaDe(a) : C.OG_IMAGEM),
      articleSection: trilha.nome,
      author: PESSOA,
      publisher: PESSOA,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.abertura'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: migalhas.map(([nome, url], i) => ({ '@type': 'ListItem', position: i + 1, name: nome, item: abs(url) })),
    },
  ];
  if (faq.length) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }

  const conteudo = `<div class="wrap estreito">
    <nav class="migalha" aria-label="Você está em">${migalhas.slice(0, -1).map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(' / ')}</nav>
    <article class="artigo">
      <h1>${esc(a.titulo)}</h1>
      <div class="autoria">
        <img src="${C.AVATAR}" width="40" height="40" alt="${esc(C.NOME)}" />
        <div>Por <a href="/sobre/"><strong>${esc(C.NOME)}</strong></a>, ${esc(C.CARGO.toLowerCase())}<br />
        Publicado em <time datetime="${a.publicado}">${dataBR(a.publicado)}</time>${a.atualizado !== a.publicado ? ` · atualizado em <time datetime="${a.atualizado}">${dataBR(a.atualizado)}</time>` : ''} · ${minutos} min de leitura</div>
      </div>
      <p class="abertura">${inline(a.resposta)}</p>
      ${sumario}
      <div class="conteudo">
${htmlFinal}
${a.pergunta ? `        <p class="pergunta-final"><strong>${inline(a.pergunta)}</strong> Me conta lá no Instagram, <a href="${C.REDES.instagram}" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">@djhonatamkt</a>.</p>` : ''}
      </div>
      ${M.POR_TRILHA[a.trilha] && !rascunho ? M.formulario(M.POR_TRILHA[a.trilha], a.slug, esc) : ''}
      ${compartilhar}
      ${cta}
      <div style="margin-top:16px">${trilha.cta === 'redes' ? blocoRedes('Gostou? O resto do conteúdo sai nas redes') : blocoRedes()}</div>
      ${relacionados}
    </article>
  </div>`;

  return layout({
    titulo: a.titulo, tituloSeo: a.seo_titulo, descricao: a.descricao, caminho, conteudo, schema,
    noindex: rascunho, tipo: 'artigo', trilha: a.trilha, ogTipo: 'article', menuAtivo: '/blog/', imagem: fs.existsSync(path.join(RAIZ, capaDe(a))) ? capaDe(a) : '',
    faixa: rascunho ? '<div class="rascunho">Rascunho em revisão · não indexado</div>' : '',
  });
}

function paginaTrilha(id, publicados) {
  const t = C.TRILHAS[id];
  const caminho = `/blog/${id}/`;
  const lista = publicados.filter((a) => a.trilha === id);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: t.nome, description: t.descricao, url: abs(caminho), author: PESSOA,
      hasPart: lista.map((a) => ({ '@type': 'BlogPosting', headline: a.titulo, url: abs(`/blog/${a.slug}/`) })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: abs('/') },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: abs('/blog/') },
      { '@type': 'ListItem', position: 3, name: t.nome, item: abs(caminho) }] },
  ];
  const conteudo = `<div class="wrap">
    <nav class="migalha" aria-label="Você está em"><a href="/">Início</a> / <a href="/blog/">Blog</a></nav>
    <div style="padding:24px 0 72px">
      ${temArquivo(capaTrilha(id)) ? `<img class="capa-trilha" src="${capaTrilha(id)}" width="1200" height="630" alt="Trilha ${esc(t.nome)}" />` : ''}
      <h1>${esc(t.nome)}</h1>
      <p class="lead">${esc(t.descricao)}</p>
      ${listaOuVazio(lista.slice(0, 2))}
      ${lista.length ? (M.POR_TRILHA[id] ? M.formulario(M.POR_TRILHA[id], `trilha-${id}`, esc) : M.formularioEscolha(`trilha-${id}`, esc)) : ''}
      ${lista.length > 2 ? listaOuVazio(lista.slice(2)) : ''}
    </div>
  </div>`;
  return layout({ titulo: t.nome, descricao: t.descricao, caminho, conteudo, schema, menuAtivo: '/blog/', noindex: lista.length === 0, imagem: temArquivo(capaTrilha(id)) ? capaTrilha(id) : '' });
}

function paginaBlog(publicados) {
  const descricao = 'Tráfego pago, marketing digital e conteúdo, escritos por quem roda campanha todo dia. Para quem anuncia sozinho, para clínicas e para quem vive de marketing.';
  const trilhas = Object.entries(C.TRILHAS).filter(([id]) => publicados.some((a) => a.trilha === id)).map(([id, t]) => `<a class="card porta card-artigo" href="/blog/${id}/">
        ${temArquivo(capaTrilha(id)) ? `<img class="capa" src="${capaTrilha(id)}" width="1200" height="630" alt="Trilha ${esc(t.nome)}" loading="lazy" />` : ''}
        <h3>${esc(t.nome)}</h3>
        <span class="meta-card">${((n) => n === 1 ? "1 artigo" : n + " artigos")(publicados.filter((a) => a.trilha === id).length)} · Ver artigos →</span>
      </a>`).join('\n');
  const schema = [{ '@context': 'https://schema.org', '@type': 'Blog', name: `Blog do ${C.NOME}`, description: descricao, url: abs('/blog/'), inLanguage: 'pt-BR', author: PESSOA,
    blogPost: publicados.map((a) => ({ '@type': 'BlogPosting', headline: a.titulo, url: abs(`/blog/${a.slug}/`), datePublished: a.publicado })) }];
  const conteudo = `<div class="wrap">
    <div style="padding:56px 0 72px">
      <div class="kicker">Blog</div>
      <h1>Tráfego e marketing sem enrolação.</h1>
      <p class="lead">${esc(descricao)}</p>
      <div class="grade grade-2">${trilhas}</div>
      ${M.formularioEscolha('blog', esc)}
      <h2 style="margin-top:64px">Artigos recentes</h2>
      ${listaOuVazio(publicados.slice(0, 10))}
    </div>
  </div>`;
  return layout({ titulo: 'Blog', descricao, caminho: '/blog/', conteudo, schema, menuAtivo: '/blog/' });
}

function sitemap(publicados) {
  const urls = [
    ['/', HOJE], ['/sobre/', HOJE], ['/calculadora/', HOJE], ['/privacidade/', HOJE], ['/blog/', publicados[0]?.atualizado || HOJE],
    ...Object.keys(C.TRILHAS).filter((id) => publicados.some((a) => a.trilha === id)).map((id) => [`/blog/${id}/`, publicados.find((a) => a.trilha === id).atualizado]),
    ...publicados.map((a) => [`/blog/${a.slug}/`, a.atualizado]),
    ...C.SITEMAP_EXTRAS.map((p) => [p, null]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url>\n    <loc>${abs(u)}</loc>${d ? `\n    <lastmod>${d}</lastmod>` : ''}\n  </url>`).join('\n')}
</urlset>
`;
}

// ---------- execução ----------
const artigos = carregarArtigos();
const publicados = artigos.filter((a) => a.status === 'publicado');
const ctx = { C, esc, abs, layout, PESSOA, linkWhats, linkCurso, formulario: (id, origem) => M.formulario(id, origem, esc), formularioEscolha: (origem) => M.formularioEscolha(origem, esc), cartaoArtigo, listaOuVazio, blocoRedes, publicados };

escrever('index.html', P.home(ctx));
escrever('sobre/index.html', P.sobre(ctx));
escrever('calculadora/index.html', P.calculadora(ctx));
escrever('404.html', P.naoEncontrado(ctx));
escrever('privacidade/index.html', M.privacidade(ctx));
escrever('obrigado/index.html', M.obrigado(ctx));
escrever('materiais/checklist-cfm/index.html', M.checklistCfm(ctx));
escrever('materiais/checklist-primeira-campanha/index.html', M.checklistCampanha(ctx));
escrever('blog/index.html', paginaBlog(publicados));
for (const id of Object.keys(C.TRILHAS)) escrever(`blog/${id}/index.html`, paginaTrilha(id, publicados));
for (const a of artigos) escrever(`blog/${a.slug}/index.html`, paginaArtigo(a, publicados));
escrever('sitemap.xml', sitemap(publicados));
escrever('llms.txt', [
  `# ${C.NOME} · ${C.MARCA}`, '',
  `> ${C.NOME}, gestor de tráfego pago há mais de 5 anos. Conteúdo sobre Meta Ads para quem anuncia sozinho e gestão de tráfego para clínicas e profissionais de saúde.`, '',
  '## Páginas', `- [Sobre o autor](${abs('/sobre/')})`, `- [Blog](${abs('/blog/')})`, `- [Calculadora de anúncios para clínicas](${abs('/calculadora/')}): custo por paciente e retorno a partir dos números do mês`, `- [Curso ${C.CURSO.nome}](${abs(C.CURSO.url)})`, '',
  ...Object.entries(C.TRILHAS).filter(([id]) => publicados.some((a) => a.trilha === id)).flatMap(([id, t]) => [
    `## ${t.nome}`, ...publicados.filter((a) => a.trilha === id).map((a) => `- [${a.titulo}](${abs('/blog/' + a.slug + '/')}): ${a.resposta.replace(/\*\*/g, '')}`), '']),
].join('\n'));

// Remove pastas de artigos que não existem mais na fonte.
const validos = new Set([...Object.keys(C.TRILHAS), ...artigos.map((a) => a.slug)]);
const dirBlog = path.join(RAIZ, 'blog');
for (const d of fs.readdirSync(dirBlog, { withFileTypes: true })) {
  if (d.isDirectory() && !validos.has(d.name)) {
    fs.rmSync(path.join(dirBlog, d.name), { recursive: true });
    console.log(`  removido blog/${d.name}/ (não está mais em artigos/)`);
  }
}

console.log(`Gerado: ${gerados.length} arquivos · ${publicados.length} publicado(s), ${artigos.length - publicados.length} rascunho(s)`);
