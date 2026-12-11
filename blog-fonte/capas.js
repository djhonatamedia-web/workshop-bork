// Gera a capa 1200x630 de cada artigo (cards do blog + prévia no WhatsApp/LinkedIn).
// Uso: node blog-fonte/capas.js   (precisa do Google Chrome instalado; só refaz a capa se o título ou a trilha mudar)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const os = require('os');
const C = require('./config');

const RAIZ = path.resolve(__dirname, '..');
const ARTIGOS = path.join(__dirname, 'artigos');
const SAIDA = path.join(RAIZ, 'assets', 'capas');
const MANIFESTO = path.join(__dirname, 'capas.json');
const CHROMES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const CORES = { 'aprenda-meta-ads': '#e11d48', 'trafego-para-clinicas': '#14b8a6', 'marketing-digital': '#f59e0b', 'criacao-de-conteudo': '#8b5cf6' };
const VERSAO_TEMPLATE = '2';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chrome = CHROMES.find((c) => fs.existsSync(c));
if (!chrome) console.log('Chrome não encontrado: capas não geradas (o site usa a imagem padrão).');

if (chrome) {
fs.mkdirSync(SAIDA, { recursive: true });
const manifesto = fs.existsSync(MANIFESTO) ? JSON.parse(fs.readFileSync(MANIFESTO, 'utf8')) : {};
const avatar = 'data:image/webp;base64,' + fs.readFileSync(path.join(RAIZ, 'assets', 'djhonata-avatar-160.webp')).toString('base64');

let feitas = 0;
for (const arq of fs.readdirSync(ARTIGOS).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
  const txt = fs.readFileSync(path.join(ARTIGOS, arq), 'utf8');
  const campo = (k) => ((txt.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [])[1] || '').trim();
  const slug = campo('slug'), titulo = campo('titulo'), trilha = campo('trilha');
  if (!slug || !titulo) continue;
  const hash = crypto.createHash('md5').update([VERSAO_TEMPLATE, titulo, trilha].join('|')).digest('hex');
  const destino = path.join(SAIDA, `${slug}.png`);
  if (manifesto[slug] === hash && fs.existsSync(destino)) continue;

  const cor = CORES[trilha] || '#e11d48';
  const nomeTrilha = (C.TRILHAS[trilha] || {}).nome || '';
  const tam = titulo.length > 90 ? 50 : titulo.length > 65 ? 58 : 66;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:1200px;height:630px;overflow:hidden}
    body{background:#07090d;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#f4f6fa;position:relative;padding:72px 80px}
    .brilho{position:absolute;right:-180px;top:-200px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,${cor}55,transparent 65%)}
    .barra{position:absolute;left:0;top:0;bottom:0;width:10px;background:${cor}}
    .tag,h1,.rodape{position:relative;z-index:1}
    .tag{display:inline-block;font-size:24px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${cor};border:2px solid ${cor};border-radius:999px;padding:8px 22px}
    h1{font-size:${tam}px;line-height:1.12;font-weight:800;margin-top:34px;max-width:1000px;letter-spacing:-.01em}
    .rodape{position:absolute!important;left:80px;bottom:60px;display:flex;align-items:center;gap:18px;font-size:26px;color:#b8c0cc}
    .rodape img{width:64px;height:64px;border-radius:50%;border:3px solid ${cor}}
    .rodape strong{color:#f4f6fa}
  </style></head><body><div class="brilho"></div><div class="barra"></div>
    <span class="tag">${esc(nomeTrilha)}</span><h1>${esc(titulo)}</h1>
    <div class="rodape"><img src="${avatar}"><div><strong>${esc(C.NOME)}</strong> · ${esc(C.MARCA)}</div></div>
  </body></html>`;
  const tmp = path.join(os.tmpdir(), `capa-${slug}.html`);
  fs.writeFileSync(tmp, html);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--screenshot=${destino}`, '--window-size=1200,630', 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  fs.unlinkSync(tmp);
  manifesto[slug] = hash;
  feitas++;
  console.log('capa:', slug);
}
// Capas das trilhas: nome grande + descrição
for (const [id, t] of Object.entries(C.TRILHAS)) {
  const chave = 'trilha-' + id;
  const hash = crypto.createHash('md5').update([VERSAO_TEMPLATE, 't1', t.nome, t.descricao].join('|')).digest('hex');
  const destino = path.join(SAIDA, chave + '.png');
  if (manifesto[chave] === hash && fs.existsSync(destino)) continue;
  const cor = CORES[id] || '#e11d48';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:1200px;height:630px;overflow:hidden}
    body{background:#07090d;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#f4f6fa;position:relative;padding:80px}
    .brilho{position:absolute;left:-160px;bottom:-260px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,${cor}66,transparent 65%)}
    .linhas{position:absolute;right:70px;top:70px;display:flex;gap:14px}
    .linhas i{display:block;width:14px;height:120px;border-radius:7px;background:${cor};opacity:.25}
    .linhas i:nth-child(2){height:180px;opacity:.45}.linhas i:nth-child(3){height:240px;opacity:.7}.linhas i:nth-child(4){height:300px;opacity:1}
    .tag,h1,p,.rodape{position:relative;z-index:1}
    .tag{font-size:26px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:${cor}}
    h1{font-size:${t.nome.length > 20 ? 92 : 108}px;line-height:1.02;font-weight:800;margin-top:22px;max-width:820px;letter-spacing:-.02em}
    p{font-size:30px;line-height:1.35;color:#b8c0cc;margin-top:28px;max-width:860px}
    .rodape{position:absolute!important;left:80px;bottom:56px;font-size:24px;color:#7f8898}
    .rodape strong{color:#f4f6fa}
  </style></head><body><div class="brilho"></div><div class="linhas"><i></i><i></i><i></i><i></i></div>
    <div class="tag">Trilha</div><h1>${esc(t.nome)}</h1><p>${esc(t.descricao)}</p>
    <div class="rodape"><strong>${esc(C.MARCA)}</strong> · por ${esc(C.NOME)}</div>
  </body></html>`;
  const tmp = path.join(os.tmpdir(), `capa-${chave}.html`);
  fs.writeFileSync(tmp, html);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--screenshot=${destino}`, '--window-size=1200,630', 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  fs.unlinkSync(tmp);
  manifesto[chave] = hash;
  feitas++;
  console.log('capa:', chave);
}
fs.writeFileSync(MANIFESTO, JSON.stringify(manifesto, null, 2));
if (feitas) console.log(`Capas: ${feitas} nova(s).`);
}
