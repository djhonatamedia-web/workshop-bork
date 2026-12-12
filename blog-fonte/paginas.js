// Textos fixos: home, /sobre/ e 404. Só fatos já publicados no /vendas/ (5+ anos, segmentos atendidos).
// Antes de colocar número novo aqui (clientes, verba gerida, resultados), confirmar com o Djhonata.

exports.home = ({ C, esc, abs, layout, PESSOA, linkWhats, linkCurso, listaOuVazio, blocoRedes, publicados, formularioEscolha }) => {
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
      ${formularioEscolha('home')}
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

// Calculadora para clínicas: tudo roda no navegador, nada é enviado. Sem números "de mercado" inventados:
// o diagnóstico compara só as etapas do próprio funil da pessoa.
exports.calculadora = ({ C, esc, abs, layout, PESSOA, formulario }) => {
  const descricao = 'Calculadora gratuita para clínicas: coloque verba, contatos, agendamentos e ticket e descubra o custo por paciente e quanto voltou de cada real investido em anúncio.';
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Calculadora de retorno de anúncios para clínicas', url: abs('/calculadora/'), applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' }, author: PESSOA, description: descricao },
  ];
  const campo = (id, rotulo, valor, ajuda, sufixo = '') => `<label class="calc-campo"><span>${rotulo}</span>
          <div class="calc-input">${sufixo === 'R$' ? '<i>R$</i>' : ''}<input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${valor}" />${sufixo === '%' ? '<i>%</i>' : ''}</div>
          <small>${ajuda}</small></label>`;
  const conteudo = `<div class="wrap estreito">
    <div style="padding:56px 0 72px">
      <div class="kicker">Ferramenta gratuita</div>
      <h1>Quanto custa cada paciente que vem do seu anúncio?</h1>
      <p class="lead">Coloque os números do último mês. A conta mostra quanto você pagou por contato, por agendamento e por paciente, e quanto voltou de cada real investido. Nada é enviado: a conta acontece no seu navegador.</p>

      <form class="calc" id="calc" onsubmit="return false">
        <fieldset><legend>O que você investiu no mês</legend>
          ${campo('verba', 'Verba de anúncio', '700', 'O que saiu para a Meta ou o Google.', 'R$')}
          ${campo('gestao', 'Gestão e ferramentas', '1800', 'Gestor, agência, CRM. Se você mesmo cuida, coloque 0.', 'R$')}
        </fieldset>
        <fieldset><legend>O que aconteceu</legend>
          ${campo('contatos', 'Contatos que chegaram', '40', 'Conversas no WhatsApp ou cadastros vindos do anúncio.')}
          ${campo('agendou', 'Desses, quantos % agendaram', '30', 'Avaliação ou consulta marcada.', '%')}
          ${campo('compareceu', 'Dos agendados, quantos % compareceram', '80', 'Quem apareceu de fato.', '%')}
          ${campo('fechou', 'Dos que vieram, quantos % fecharam', '50', 'Compraram o procedimento ou o tratamento.', '%')}
          ${campo('ticket', 'Ticket médio por paciente', '1500', 'Quanto, em média, cada paciente novo pagou.', 'R$')}
        </fieldset>
      </form>

      <section class="calc-resultado" aria-live="polite">
        <div class="calc-grade">
          <div><span>Investimento total</span><strong id="r-invest">-</strong></div>
          <div><span>Custo por contato</span><strong id="r-contato">-</strong></div>
          <div><span>Custo por agendamento</span><strong id="r-agend">-</strong></div>
          <div><span>Custo por paciente</span><strong id="r-paciente">-</strong></div>
          <div><span>Pacientes novos</span><strong id="r-pacientes">-</strong></div>
          <div><span>Faturamento</span><strong id="r-fat">-</strong></div>
        </div>
        <div class="calc-retorno"><span>Para cada R$ 1 investido, voltaram</span><strong id="r-retorno">-</strong></div>
        <p class="calc-leitura" id="r-leitura"></p>
        <p class="calc-funil" id="r-funil"></p>
      </section>

      <div class="card porta" style="margin-top:32px">
        <span class="tag">Quer ajuda com esses números?</span>
        <h3 style="margin-top:8px">Me manda o resultado no WhatsApp</h3>
        <p>O botão já leva a sua conta pronta. Eu olho e te digo onde está o gargalo. Quem responde sou eu, não um robô com nome de gente.</p>
        <a class="btn" id="calc-whats" href="https://wa.me/${C.WHATSAPP}" target="_blank" rel="noopener" data-evento="ContatoOrganico" style="margin-top:18px">Enviar meu resultado</a>
      </div>

      <div class="conteudo" style="margin-top:40px">
        <h2>Como ler o resultado</h2>
        <p><strong>Custo por paciente</strong> é o número que importa. Custo por contato baixo engana: contato barato que não agenda sai caro.</p>
        <p><strong>Retorno</strong> é o faturamento dividido por tudo o que você investiu. Abaixo de 1, o anúncio está custando mais do que trazendo. Lembre que faturamento não é lucro: desconte o custo do procedimento antes de comemorar.</p>
        <p>Não tem os números? Esse é o primeiro problema a resolver. Escrevi sobre isso em <a href="/blog/medir-leads-whatsapp-anuncio/">como medir os leads do WhatsApp que vêm de anúncio</a> e em <a href="/blog/quanto-custa-gestor-de-trafego-clinica/">quanto custa um gestor de tráfego para clínica</a>.</p>
      </div>

      <div style="margin-top:40px">${formulario('cfm', 'calculadora')}</div>
    </div>
  </div>
  <script>
  (function () {
    var $ = function (id) { return document.getElementById(id); };
    var num = function (id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };
    var brl = function (v) { return isFinite(v) && v > 0 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v < 100 ? 2 : 0 }) : '-'; };
    var dec = function (v, c) { return v.toLocaleString('pt-BR', { maximumFractionDigits: c, minimumFractionDigits: c }); };
    function calcular() {
      var invest = num('verba') + num('gestao');
      var contatos = num('contatos');
      var agend = contatos * num('agendou') / 100;
      var vieram = agend * num('compareceu') / 100;
      var pacientes = vieram * num('fechou') / 100;
      var fat = pacientes * num('ticket');
      var retorno = invest ? fat / invest : 0;
      $('r-invest').textContent = brl(invest);
      $('r-contato').textContent = contatos ? brl(invest / contatos) : '-';
      $('r-agend').textContent = agend ? brl(invest / agend) : '-';
      $('r-paciente').textContent = pacientes ? brl(invest / pacientes) : '-';
      $('r-pacientes').textContent = dec(pacientes, pacientes < 10 ? 1 : 0);
      $('r-fat').textContent = brl(fat);
      $('r-retorno').textContent = invest ? 'R$ ' + dec(retorno, 2) : '-';
      var leitura = !invest || !contatos ? 'Preencha o investimento e os contatos para ver a conta.'
        : retorno < 1 ? 'O anúncio está custando mais do que trazendo. Antes de aumentar a verba, descubra em qual etapa os pacientes estão se perdendo.'
        : retorno < 3 ? 'O anúncio se paga, mas a margem é apertada. Desconte o custo do procedimento: pode estar sobrando pouco.'
        : 'Cada real investido está voltando várias vezes. Se a agenda comporta, esse é o momento de pensar em escalar com cuidado.';
      $('r-leitura').textContent = leitura;
      var etapas = [['o agendamento', num('agendou'), 'Se pouca gente agenda, olhe a velocidade e o jeito de responder no WhatsApp.'], ['o comparecimento', num('compareceu'), 'Se muita gente falta, confirme a consulta na véspera e no dia.'], ['o fechamento', num('fechou'), 'Se pouca gente fecha, revise a oferta e a conversa na consulta.']];
      var pior = etapas.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
      $('r-funil').textContent = contatos ? 'A etapa que mais perde gente no seu funil é ' + pior[0] + ': só ' + dec(pior[1], 0) + '% passam dela. ' + pior[2] : '';
      var msg = 'Oi, Djhonata! Fiz a conta na calculadora do site: investi ' + brl(invest) + ', chegaram ' + dec(contatos, 0) + ' contatos, custo por paciente de ' + (pacientes ? brl(invest / pacientes) : '-') + ' e retorno de R$ ' + dec(retorno, 2) + ' por real. Quero entender onde melhorar.';
      $('calc-whats').href = 'https://wa.me/${C.WHATSAPP}?text=' + encodeURIComponent(msg);
    }
    document.getElementById('calc').addEventListener('input', calcular);
    calcular();
  })();
  </script>`;
  return layout({ titulo: 'Calculadora de anúncios para clínicas', tituloSeo: 'Calculadora: quanto custa cada paciente do anúncio', descricao, caminho: '/calculadora/', conteudo, schema, tipo: 'ferramenta' });
};
