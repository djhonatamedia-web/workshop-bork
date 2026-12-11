// Textos fixos: home, /sobre/ e 404. Só fatos já publicados no /vendas/ (5+ anos, segmentos atendidos).
// Antes de colocar número novo aqui (clientes, verba gerida, resultados), confirmar com o Djhonata.

exports.home = ({ C, esc, abs, layout, PESSOA, linkWhats, linkCurso, listaOuVazio, blocoRedes, publicados }) => {
  const descricao = 'Djhonata Filho, gestor de tráfego pago há mais de 5 anos. Conteúdo sobre Meta Ads para quem anuncia sozinho e gestão de tráfego para clínicas.';
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${C.URL}/#site`, name: C.MARCA, url: abs('/'), inLanguage: 'pt-BR', publisher: { '@id': PESSOA['@id'] } },
    { '@context': 'https://schema.org', ...PESSOA },
  ];
  const conteudo = `<section class="hero" style="border-top:0">
    <div class="wrap hero-grid">
      <div>
        <div class="kicker">Tráfego pago · Meta Ads</div>
        <h1>Anúncio que vira <em>cliente</em>, explicado por quem roda campanha todo dia.</h1>
        <p class="lead">Eu sou o Djhonata. Trabalho com tráfego pago há mais de 5 anos para médicos, clínicas, escolas e outros negócios. Aqui eu ensino o que funciona e mostro como trabalho.</p>
        <p style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px">
          <a class="btn" href="/blog/">Ler o blog</a>
          <a class="btn btn-sec" href="/sobre/">Quem sou eu</a>
        </p>
      </div>
      <div class="foto"><img src="${C.FOTO}" width="720" height="720" alt="Djhonata Filho, gestor de tráfego pago" fetchpriority="high" /></div>
    </div>
  </section>

  <section>
    <div class="wrap">
      <div class="eyebrow">Por onde começar</div>
      <h2>O que você procura?</h2>
      <div class="grade grade-2">
        <div class="card porta">
          <span class="tag">Quero aprender</span>
          <h3 style="margin-top:8px">Anunciar sozinho no Meta Ads</h3>
          <p>Artigos práticos sobre campanha, orçamento e pixel. E o curso ${esc(C.CURSO.nome)}, para colocar a primeira campanha no ar com o passo a passo.</p>
          <p style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn btn-sec" href="/blog/aprenda-meta-ads/">Ver artigos</a>
            <a class="btn" href="${linkCurso('home')}" data-evento="CliqueCursoOrganico">Conhecer o curso</a>
          </p>
        </div>
        <div class="card porta">
          <span class="tag">Tenho uma clínica</span>
          <h3 style="margin-top:8px">Gestão de tráfego para saúde</h3>
          <p>Campanhas para clínicas e médicos dentro das regras do CFM, com cada contato do WhatsApp medido do anúncio até a conversa.</p>
          <p style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn btn-sec" href="/blog/trafego-para-clinicas/">Ver artigos</a>
            <a class="btn" href="${linkWhats('Oi, Djhonata! Vim pelo seu site e quero conversar sobre os anúncios da minha clínica.')}" target="_blank" rel="noopener" data-evento="ContatoOrganico">Falar no WhatsApp</a>
          </p>
        </div>
      </div>
    </div>
  </section>

  <section>
    <div class="wrap">
      <div class="eyebrow">Blog</div>
      <h2>Artigos recentes</h2>
      ${listaOuVazio(publicados.slice(0, 4))}
      <div style="margin-top:24px">${blocoRedes()}</div>
    </div>
  </section>`;
  return layout({ titulo: `${C.NOME} · Gestor de tráfego pago`, descricao, caminho: '/', conteudo, schema });
};

exports.sobre = ({ C, abs, layout, PESSOA, linkWhats, blocoRedes }) => {
  const descricao = 'Quem é Djhonata Filho: gestor de tráfego pago há mais de 5 anos, com experiência em médicos, clínicas, escolas e negócios de serviço.';
  const schema = [
    { '@context': 'https://schema.org', '@type': 'ProfilePage', url: abs('/sobre/'), mainEntity: PESSOA, inLanguage: 'pt-BR' },
  ];
  const conteudo = `<div class="wrap estreito">
    <div style="padding:56px 0 72px">
      <div class="kicker">Sobre</div>
      <h1>Eu sou o Djhonata.</h1>
      <div class="foto" style="margin:32px 0;max-width:280px"><img src="${C.FOTO}" width="720" height="720" alt="Djhonata Filho" /></div>
      <div class="conteudo">
        <p>Trabalho com tráfego pago há mais de 5 anos. Já atendi médicos, nutricionistas, psicólogos, escolas particulares, empresas de transporte e outros negócios de serviço.</p>
        <p>Hoje a maior parte do meu trabalho é com <strong>clínicas e médicos</strong>: campanhas de Meta Ads que levam o paciente para o WhatsApp, com cada conversa ligada ao anúncio que a gerou. Também cuido para que os anúncios respeitem as regras de publicidade médica do CFM.</p>
        <p>Para quem quer aprender a anunciar sozinho, eu criei o curso <a href="${C.CURSO.url}">${C.CURSO.nome}</a>: o que eu faço no dia a dia com os clientes, reduzido ao que você precisa para começar.</p>
        <p>Neste site eu escrevo sobre o que vejo nas contas que gerencio. Também publico conteúdo no Instagram, no YouTube e no TikTok.</p>
      </div>
      <p style="margin-top:28px"><a class="btn" href="${linkWhats('Oi, Djhonata! Vim pelo seu site e quero conversar.')}" target="_blank" rel="noopener" data-evento="ContatoOrganico">Falar no WhatsApp</a></p>
      <div style="margin-top:40px">${blocoRedes()}</div>
    </div>
  </div>`;
  return layout({ titulo: 'Sobre', descricao, caminho: '/sobre/', conteudo, schema, menuAtivo: '/sobre/' });
};

exports.naoEncontrado = ({ layout }) => layout({
  titulo: 'Página não encontrada',
  descricao: 'Esta página não existe.',
  caminho: null,
  noindex: true,
  conteudo: `<div class="wrap estreito"><div style="padding:96px 0">
    <div class="kicker">Erro 404</div>
    <h1>Essa página não existe.</h1>
    <p class="lead">O link pode estar errado ou a página mudou de endereço.</p>
    <p style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="/">Ir para o início</a><a class="btn btn-sec" href="/blog/">Ver o blog</a></p>
  </div></div>`,
});
