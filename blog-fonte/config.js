// Configuração do site orgânico (home, /sobre/, /blog/). Mude aqui, rode `node blog-fonte/gerar.js`.
module.exports = {
  URL: 'https://trafegodobasico.com.br',
  NOME: 'Djhonata Filho',
  CARGO: 'Gestor de tráfego pago',
  MARCA: 'Tráfego do Básico',

  // Atendimento (confirmado pelo Djhonata em 11/12/2026)
  WHATSAPP: '5548988399690',

  REDES: {
    instagram: 'https://www.instagram.com/djhonatamkt/',
    youtube: 'https://www.youtube.com/@djhonatamkt',
    tiktok: 'https://www.tiktok.com/@djhonatamkt',
    linkedin: 'https://www.linkedin.com/in/djhonatamkt/',
  },

  FOTO: '/assets/djhonata-icon-720.webp',
  AVATAR: '/assets/djhonata-avatar-160.webp',
  OG_IMAGEM: '/assets/djhonata-720.webp',

  CURSO: {
    nome: 'Meta Ads do Básico',
    url: '/vendas/',
  },

  TRILHAS: {
    'aprenda-meta-ads': {
      nome: 'Aprenda tráfego pago',
      descricao: 'Para quem quer anunciar sozinho no Meta Ads e no Google Ads: campanhas, orçamento, pixel e os erros que mais custam dinheiro no começo.',
      cta: 'curso',
    },
    'trafego-para-clinicas': {
      nome: 'Tráfego para clínicas',
      descricao: 'Para donos de clínica e médicos: como anunciar dentro das regras do CFM, medir os contatos do WhatsApp e saber o que esperar de um gestor.',
      cta: 'contato',
    },
    'marketing-digital': {
      nome: 'Marketing digital',
      descricao: 'Para quem trabalha com marketing ou toca o próprio negócio: estratégia, IA e o que muda de verdade no mercado, sem modinha.',
      cta: 'curso',
    },
    'criacao-de-conteudo': {
      nome: 'Criação de conteúdo',
      descricao: 'Para quem quer aparecer nas redes sem virar refém do algoritmo: ideia, gancho, roteiro e constância.',
      cta: 'redes',
    },
  },

  // Páginas fora do blog que entram no sitemap. As de anúncio (/cadastro/, /quiz/, /quiz-anuncios/,
  // /diagnostico/) saíram em 2026-12-11: sem link interno e com pouco texto, só pesavam na auditoria.
  SITEMAP_EXTRAS: ['/vendas/', '/links/'],
};
