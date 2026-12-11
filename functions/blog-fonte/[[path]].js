// A pasta blog-fonte/ guarda o gerador e os rascunhos em Markdown: não é para ser servida.
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noindex' } });
}
