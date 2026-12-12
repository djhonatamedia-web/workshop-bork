// Iscas de e-mail (Brevo): checklists, formulário, /obrigado/ e /privacidade/.
// As páginas dos materiais ficam com noindex e fora do sitemap: quem chega nelas veio pelo formulário.
// O envio vai para functions/inscrever.js, que grava o contato na lista do Brevo.

const RESOLUCAO_CFM = 'https://sistemas.cfm.org.br/normas/visualizar/resolucoes/BR/2023/2336';

const MATERIAIS = {
  cfm: {
    caminho: '/materiais/checklist-cfm/',
    titulo: 'Checklist CFM do anúncio médico',
    chamada: 'Antes de subir o próximo anúncio, passa ele neste checklist.',
    texto: 'As regras da Resolução CFM 2.336/2023 numa lista só: o que tem que aparecer, o que pode e o que dá processo ético. Imprime, cola do lado do computador e confere antes de publicar.',
    botao: 'Quero o checklist',
  },
  campanha: {
    caminho: '/materiais/checklist-primeira-campanha/',
    titulo: 'Checklist da 1ª campanha no Meta Ads',
    chamada: 'Vai subir a primeira campanha? Confere isso antes de colocar dinheiro.',
    texto: 'Tudo o que precisa estar pronto antes de apertar o "Publicar": conta, pixel, objetivo, público, criativo e o que fazer (e não fazer) nos primeiros dias.',
    botao: 'Quero o checklist',
  },
};

// Qual material aparece em cada trilha. Trilha sem material não mostra formulário.
const POR_TRILHA = {
  'trafego-para-clinicas': 'cfm',
  'aprenda-meta-ads': 'campanha',
  'marketing-digital': 'campanha',
};

exports.MATERIAIS = MATERIAIS;
exports.POR_TRILHA = POR_TRILHA;

// Envia por JavaScript (site.js). Sem o script, o formulário ainda funciona: POST comum para /inscrever.
// O campo "site" é armadilha para robô e fica escondido no próprio HTML, para não depender do CSS.
const molde = ({ chamada, texto, topo, botao, origem }, esc) => `<form class="isca" method="post" action="/inscrever" data-isca>
        <span class="tag">Material gratuito</span>
        <h3>${esc(chamada)}</h3>
        <p>${esc(texto)}</p>
        ${topo}
        <input type="hidden" name="origem" value="${esc(origem)}" />
        <div class="isca-campos">
          <label><span>Seu primeiro nome</span><input name="nome" type="text" autocomplete="given-name" autocapitalize="words" maxlength="60" /></label>
          <label><span>Seu melhor e-mail</span><input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="120" required /></label>
        </div>
        <div hidden><label>Deixe em branco<input name="site" type="text" tabindex="-1" autocomplete="off" /></label></div>
        <label class="isca-aceite"><input name="aceite" type="checkbox" value="sim" required /> <span>Quero receber o material e os e-mails do Djhonata. Dá pra sair quando quiser. <a href="/privacidade/">Como uso seus dados</a>.</span></label>
        <button class="btn" type="submit">${esc(botao)}</button>
        <p class="isca-msg" role="status" aria-live="polite"></p>
      </form>`;

exports.formulario = (id, origem, esc) => {
  const m = MATERIAIS[id];
  if (!m) return '';
  return molde({ ...m, origem, topo: `<input type="hidden" name="material" value="${id}" />` }, esc);
};

// Páginas com os dois públicos (home, /blog/, trilhas sem material próprio): a pessoa escolhe o checklist.
exports.formularioEscolha = (origem, esc) => {
  const opcao = (id, titulo) => `<label><input type="radio" name="material" value="${id}" required /><span><strong>${titulo}</strong><small>${esc(MATERIAIS[id].titulo)}</small></span></label>`;
  return molde({
    chamada: 'Leva um checklist de graça. Qual é o seu caso?',
    texto: 'Uma lista pra conferir antes de colocar dinheiro em anúncio. Escolhe o seu e eu libero na hora.',
    botao: 'Quero o checklist',
    origem,
    topo: `<fieldset class="isca-escolha"><legend>Escolha o seu checklist</legend>
          ${opcao('cfm', 'Tenho uma clínica')}
          ${opcao('campanha', 'Quero anunciar sozinho')}
        </fieldset>`,
  }, esc);
};

// ---------- páginas dos materiais ----------
const item = (t, d) => `<li><span class="caixa" aria-hidden="true"></span><div><strong>${t}</strong>${d ? `<small>${d}</small>` : ''}</div></li>`;
const bloco = (titulo, itens) => `<div class="check-bloco"><h2>${titulo}</h2><ul class="check">${itens.join('')}</ul></div>`;

function paginaMaterial({ layout }, id, corpo, rodape) {
  const m = MATERIAIS[id];
  return layout({
    titulo: m.titulo,
    descricao: m.texto,
    caminho: m.caminho,
    noindex: true,
    tipo: 'material',
    conteudo: `<div class="wrap estreito material">
    <div style="padding:48px 0 72px">
      <div class="kicker">Material gratuito · Tráfego do Básico</div>
      <h1>${m.titulo}</h1>
      <p class="sem-imprimir" style="margin:18px 0 28px"><button class="btn btn-sec" type="button" onclick="window.print()">Imprimir ou salvar em PDF</button></p>
      ${corpo}
      ${rodape}
    </div>
  </div>`,
  });
}

exports.checklistCfm = (ctx) => paginaMaterial(ctx, 'cfm', `
      <p class="lead">Este checklist resume a <a href="${RESOLUCAO_CFM}" target="_blank" rel="noopener">Resolução CFM 2.336/2023</a>, que vale desde 11 de março de 2024 para todo anúncio, post, story e site de médico e de clínica. Use para conferir antes de publicar. Na dúvida sobre um caso específico, quem bate o martelo é a resolução (ou o jurídico do seu CRM).</p>

      ${bloco('1. Tem que aparecer em todo anúncio', [
        item('Nome do médico e número do CRM, com a palavra MÉDICO', 'Art. 4º. Vale para anúncio pago, post, site e material impresso.'),
        item('Especialidade ou área de atuação registrada no CRM, seguida do número do RQE', 'Art. 4º. Se não tem RQE naquela área, não anuncia como especialista nela.'),
        item('Se for clínica: nome do estabelecimento com o número de inscrição no CRM', 'Art. 5º.'),
        item('Se for clínica: nome do Diretor Técnico-Médico com CRM (e RQE, quando exigido)', 'Art. 5º.'),
        item('No Instagram e no site: esses dados na página principal do perfil', 'Art. 6º. Stories e conteúdo temporário seguem as mesmas regras.'),
      ])}

      ${bloco('2. Pode (e muita clínica nem sabe)', [
        item('Mostrar o consultório, a estrutura e a equipe', 'Art. 9º.'),
        item('Divulgar equipamentos, dentro do que está registrado na Anvisa', 'Art. 9º. Sem citar marca comercial ou fabricante.'),
        item('Informar horários, formas de agendamento, valor da consulta e formas de pagamento', 'Art. 9º.'),
        item('Anunciar desconto em campanha, desde que não seja venda casada nem prêmio', 'Art. 9º, VIII.'),
        item('Divulgar preço de procedimento só quando ele não depende de avaliação prévia', 'Exposição de motivos da resolução.'),
        item('Selfie, foto e áudio, desde que sem sensacionalismo', 'Art. 8º. Repost conta como post seu (§3º).'),
        item('Mostrar resultados comprováveis, sem identificar o paciente', 'Art. 9º, XVI. Veja as regras do antes e depois abaixo.'),
      ])}

      ${bloco('3. Antes e depois: só com tudo isso junto', [
        item('Texto educativo junto: indicações, fatores que influenciam o resultado e possíveis complicações', 'Art. 14.'),
        item('Um conjunto de casos: resultado satisfatório, insatisfatório e complicação', 'Não pode mostrar só o caso que deu certo.'),
        item('Biotipos e tempos de evolução diferentes, quando fizer sentido', 'Art. 14.'),
        item('Paciente sem identificação e com autorização por escrito', 'Art. 14.'),
        item('Imagem sem edição, filtro ou retoque', 'Art. 14.'),
        item('Se a imagem não for sua, cite a fonte do banco de imagens', 'Art. 14.'),
        item('Depoimento sóbrio: sem adjetivo de superioridade e sem promessa de resultado', 'Art. 14.'),
      ])}

      ${bloco('4. Não pode (é aqui que mora o processo ético)', [
        item('Prometer, garantir ou insinuar bom resultado', 'Art. 11, XII. Inclui imagem que sugere resultado garantido (§2º).'),
        item('Usar título de "melhor médico", "referência", "o mais procurado" e prêmios do tipo', 'Art. 11, XIII.'),
        item('Sensacionalismo, autopromoção e conteúdo inverídico', 'Art. 11, XVI.'),
        item('Atribuir a um equipamento ou técnica uma capacidade que os outros não têm', 'Art. 11.'),
        item('Divulgar equipamento ou medicamento sem registro na Anvisa, ou método não reconhecido pelo CFM', 'Art. 11.'),
        item('Não especialista sugerir que trata órgão ou doença específica', 'Art. 11.'),
        item('Transmitir procedimento ao vivo', 'Art. 11.'),
        item('Oferecer consórcio de procedimento', 'Art. 11.'),
        item('Oferecer "consultoria" por mensagem no lugar da consulta', 'Art. 11.'),
        item('Oferecer serviço grátis no consultório particular ou "faça a consulta e ganhe o exame"', 'Art. 11, §4º, e exposição de motivos. Conta como concorrência desleal.'),
        item('Esconder "descoberta milagrosa" atrás de cadastro ou pagamento', 'Art. 11, §4º.'),
      ])}

      ${bloco('5. Última conferida antes de publicar', [
        item('Li o texto do anúncio procurando promessa escondida ("resultado garantido", "sem dor", "definitivo")'),
        item('A imagem não sugere resultado garantido nem foi editada'),
        item('CRM, RQE e (se clínica) diretor técnico estão no anúncio e no perfil'),
        item('O preço anunciado não depende de avaliação'),
      ])}`,
  `<div class="card" style="margin-top:32px">
        <h3>Quer que eu passe esse pente fino nos seus anúncios?</h3>
        <p>Eu faço gestão de tráfego para clínicas e médicos com as regras do CFM no processo, não no susto. Me chama e conta o que você anuncia hoje.</p>
        <p style="margin-top:14px"><a class="btn" href="${ctx.linkWhats('Oi, Djhonata! Baixei o checklist do CFM e quero conversar sobre os anúncios da minha clínica.')}" target="_blank" rel="noopener" data-evento="ContatoOrganico">Falar no WhatsApp</a></p>
      </div>
      <p class="nota">Este checklist é um resumo prático para conferência e não substitui a leitura da resolução nem orientação jurídica. Texto oficial: <a href="${RESOLUCAO_CFM}" target="_blank" rel="noopener">Resolução CFM 2.336/2023</a>.</p>`);


exports.checklistCampanha = (ctx) => paginaMaterial(ctx, 'campanha', `
      <p class="lead">Marque cada item antes de apertar o "Publicar". A maioria das campanhas que "não funcionam" no começo tropeça em alguma coisa daqui, e não no anúncio.</p>

      ${bloco('1. A casa arrumada', [
        item('Portfólio empresarial (o antigo Business Manager) criado no seu nome ou da empresa', 'É nele que ficam a conta de anúncios, a página e o pixel. Não use conta de anúncios de terceiros.'),
        item('Conta de anúncios com forma de pagamento cadastrada e moeda/fuso corretos', 'Moeda e fuso não mudam depois.'),
        item('Página do Facebook e perfil do Instagram conectados ao portfólio'),
        item('Se a campanha for para o WhatsApp: número do WhatsApp Business conectado à página'),
      ])}

      ${bloco('2. Rastreamento antes do dinheiro', [
        item('Pixel (conjunto de dados) instalado no site ou na página de destino', 'Sem isso a Meta não aprende quem converte.'),
        item('Evento testado na aba "Testar eventos" do Gerenciador de Eventos', 'Faça o caminho de um cliente e veja o evento chegar.'),
        item('Domínio verificado no portfólio'),
        item('Links com UTM para saber, depois, de qual anúncio veio cada venda ou contato'),
      ])}

      ${bloco('3. A campanha', [
        item('Objetivo escolhido pelo que você quer que a pessoa faça', 'Conversar no WhatsApp: Engajamento ou Leads com destino em mensagem. Cadastro: Leads. Compra no site: Vendas.'),
        item('Orçamento que você aguenta deixar rodando por pelo menos uma semana sem mexer'),
        item('Público: região certa e, no começo, segmentação aberta', 'Deixe o algoritmo achar as pessoas. Público pequeno demais encarece.'),
        item('Posicionamentos automáticos (Advantage+), a não ser que você tenha um motivo para tirar'),
      ])}

      ${bloco('4. O anúncio', [
        item('Pelo menos 2 ou 3 criativos diferentes no conjunto', 'Ângulos diferentes, não a mesma foto com outra cor.'),
        item('O começo do vídeo ou a imagem já diz para quem é e qual o problema'),
        item('Texto com uma chamada clara: o que a pessoa deve fazer agora'),
        item('A página ou o WhatsApp de destino está pronto para atender quem chegar', 'Anúncio bom com atendimento lento queima dinheiro do mesmo jeito.'),
      ])}

      ${bloco('5. Depois de publicar', [
        item('Não editar nos primeiros dias', 'Edição significativa (orçamento, público, criativo) reinicia a fase de aprendizado.'),
        item('Acompanhar o custo por resultado, não só curtida e alcance'),
        item('Julgar a campanha com volume: a fase de aprendizado pede cerca de 50 eventos em 7 dias', 'Com menos que isso, o resultado ainda oscila muito.'),
        item('Anotar o que mudou e quando, para saber o que causou cada variação'),
      ])}`,
  `<div class="card" style="margin-top:32px">
        <h3>Quer ver isso tudo sendo feito na tela?</h3>
        <p>No curso ${ctx.esc(ctx.C.CURSO.nome)} eu monto com você campanha de WhatsApp, de cadastro, de vendas e de remarketing, clique por clique.</p>
        <p style="margin-top:14px"><a class="btn" href="${ctx.linkCurso('checklist-campanha', 'material')}" data-evento="CliqueCursoOrganico">Conhecer o curso</a></p>
      </div>`);

exports.obrigado = ({ layout, esc }) => layout({
  titulo: 'Inscrição confirmada',
  descricao: 'Seu material está liberado.',
  caminho: '/obrigado/',
  noindex: true,
  tipo: 'obrigado',
  conteudo: `<div class="wrap estreito"><div style="padding:80px 0 96px">
    <div class="kicker">Pronto</div>
    <h1 id="ob-titulo">Seu material está liberado.</h1>
    <p class="lead">Clica no botão abaixo para abrir. Ele também vai para o seu e-mail, então dá para voltar nele depois (se não aparecer, olha a caixa de promoções ou de spam).</p>
    <p style="margin-top:28px"><a class="btn" id="ob-link" href="/blog/">Abrir o material</a></p>
    <div class="card" style="margin-top:40px">
      <h3>Enquanto isso</h3>
      <p>O conteúdo do dia a dia sai no Instagram. Me segue lá: <a href="https://www.instagram.com/djhonatamkt/" target="_blank" rel="noopener" data-evento="CliqueRedeOrganico">@djhonatamkt</a>.</p>
    </div>
  </div></div>
  <script>
  (function () {
    var M = ${JSON.stringify(Object.fromEntries(Object.entries(MATERIAIS).map(([k, v]) => [k, { url: v.caminho, titulo: v.titulo }])))};
    var m = M[new URLSearchParams(location.search).get('m')];
    if (!m) return;
    document.getElementById('ob-link').href = m.url;
    document.getElementById('ob-link').textContent = 'Abrir o ' + m.titulo.charAt(0).toLowerCase() + m.titulo.slice(1);
  })();
  </script>`,
});

exports.privacidade = ({ layout, C, linkWhats }) => layout({
  titulo: 'Política de privacidade',
  descricao: 'Como o site trafegodobasico.com.br trata os seus dados: o que é coletado, para quê e como pedir a exclusão.',
  caminho: '/privacidade/',
  conteudo: `<div class="wrap estreito"><div style="padding:56px 0 72px">
    <div class="kicker">Privacidade</div>
    <h1>Como eu uso os seus dados</h1>
    <div class="conteudo">
      <p>Sem juridiquês: aqui está o que este site coleta, para que serve e como você tira os seus dados quando quiser. Responsável: ${C.NOME}, contato pelo <a href="${linkWhats('Oi, Djhonata! Tenho uma dúvida sobre os meus dados.')}" target="_blank" rel="noopener">WhatsApp</a>.</p>
      <h2>Quando você pede um material</h2>
      <p>Guardo o seu <strong>nome</strong> e o seu <strong>e-mail</strong>, além da página em que você se cadastrou. Uso isso para mandar o material que você pediu e, depois, e-mails com conteúdo e ofertas de tráfego pago. Todo e-mail tem um link para sair da lista. A base legal é o seu consentimento, dado na caixinha do formulário (LGPD, art. 7º, I).</p>
      <p>Os contatos ficam guardados no Brevo, a ferramenta que eu uso para enviar os e-mails. Não vendo e não passo a sua lista para ninguém.</p>
      <h2>Quando você só navega</h2>
      <p>O site usa o Pixel da Meta e o Google Analytics para medir visitas e cliques e para mostrar anúncios para quem já passou por aqui. Eles usam cookies. Se você se cadastra, o seu e-mail é enviado para a Meta e o Google <strong>criptografado</strong> (em hash), só para ligar a visita ao cadastro.</p>
      <p>A calculadora para clínicas roda no seu navegador: os números que você digita não são enviados para lugar nenhum.</p>
      <h2>Seus direitos</h2>
      <p>Você pode pedir a qualquer momento para ver, corrigir ou apagar os seus dados. É só mandar mensagem no <a href="${linkWhats('Oi, Djhonata! Quero pedir a exclusão dos meus dados.')}" target="_blank" rel="noopener">WhatsApp</a> ou clicar em "descadastrar" em qualquer e-mail.</p>
      <p><small>Atualizada em dezembro de 2026.</small></p>
    </div>
  </div></div>`,
});
