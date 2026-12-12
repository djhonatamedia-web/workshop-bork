/* Rastreamento das páginas orgânicas (home, /sobre/, /blog/).
 * - PageView em toda página; ViewContent só em artigo (body[data-tipo="artigo"]), sem valor.
 * - Cliques em [data-evento] viram evento PRÓPRIO (trackCustom), 1x por visita por evento.
 * - Nunca dispara CliqueComprar nem InitiateCheckout: esses são das campanhas de venda.
 * Pixel + /tracker (CAPI) com o mesmo event_id, para deduplicar. */
(function () {
  var PIXEL = '2168037397029380';
  var GA4 = 'G-W35V426G6T';

  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL);

  var g = document.createElement('script');
  g.async = true; g.src = '/scripts/gtag.js?id=' + GA4;
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA4);

  function uid() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : Date.now() + '-' + Math.random().toString(36).slice(2);
  }

  function track(name, custom, isCustom, userData) {
    var id = uid();
    try { fbq(isCustom ? 'trackCustom' : 'track', name, custom || {}, { eventID: id }); } catch (_) {}
    fetch('/tracker', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({
        event_name: name, event_id: id, event_time: Math.floor(Date.now() / 1000),
        event_source_url: location.href, user_data: userData || {}, custom_data: custom || {}
      })
    }).catch(function () {});
  }

  track('PageView', {});

  var tipo = document.body.getAttribute('data-tipo');
  var trilha = document.body.getAttribute('data-trilha') || '';
  if (tipo === 'artigo') {
    track('ViewContent', { content_type: 'artigo', content_category: trilha, content_name: document.title });
  }

  // botão "Copiar link" do compartilhar
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-copiar]');
    if (!b) return;
    var url = b.getAttribute('data-copiar');
    var ok = function () { var t = b.textContent; b.textContent = 'Link copiado!'; setTimeout(function () { b.textContent = t; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copie o link:', url); });
    else prompt('Copie o link:', url);
  });

  var enviados = {};
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-evento]');
    if (!a) return;
    var nome = a.getAttribute('data-evento');
    if (enviados[nome]) return;
    enviados[nome] = true;
    var dados = { origem: location.pathname, trilha: trilha, destino: a.getAttribute('href') || '' };
    track(nome, dados, true);
    try { gtag('event', nome === 'ContatoOrganico' ? 'contato_whatsapp_organico' : 'clique_curso_organico', dados); } catch (_) {}
  });

  // formulário de material (Brevo): envia para /inscrever e leva para /obrigado/
  document.querySelectorAll('form[data-isca]').forEach(function (f) { f.noValidate = true; });
  document.addEventListener('submit', function (ev) {
    var f = ev.target.closest && ev.target.closest('form[data-isca]');
    if (!f) return;
    ev.preventDefault();
    var msg = f.querySelector('.isca-msg'), btn = f.querySelector('button[type=submit]');
    var email = f.email.value.trim().toLowerCase(), nome = f.nome.value.trim();
    var material = new FormData(f).get('material'), origem = f.origem.value || location.pathname;
    f.email.removeAttribute('aria-invalid');
    if (!material) { msg.textContent = 'Escolhe qual checklist você quer.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { f.email.setAttribute('aria-invalid', 'true'); msg.textContent = 'Confere o e-mail: parece que falta alguma coisa.'; f.email.focus(); return; }
    if (!f.aceite.checked) { msg.textContent = 'Marca a caixinha para eu poder te mandar o material.'; return; }
    btn.disabled = true; msg.textContent = 'Enviando...';
    fetch('/inscrever', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, nome: nome, material: material, origem: origem, trilha: trilha, site: f.site.value })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error((res.j && res.j.erro) || 'falha');
        var dados = { content_name: material, origem: origem, trilha: trilha };
        track('InscricaoIsca', dados, true, { em: email, fn: nome.toLowerCase() });
        try { gtag('event', 'inscricao_isca', dados); } catch (_) {}
        setTimeout(function () { location.href = '/obrigado/?m=' + encodeURIComponent(material); }, 400);
      })
      .catch(function (e) {
        btn.disabled = false;
        msg.textContent = e.message === 'email' ? 'Esse e-mail não parece válido. Confere?' : 'Não consegui enviar agora. Tenta de novo em um minuto ou me chama no WhatsApp.';
      });
  });
})();
