---
titulo: Como medir os leads do WhatsApp que vêm de anúncio (sem rolar a conversa até o infinito)
seo_titulo: Como medir os leads do WhatsApp que vêm de anúncio
slug: medir-leads-whatsapp-anuncio
trilha: trafego-para-clinicas
descricao: Como saber de qual anúncio veio cada conversa do WhatsApp da clínica, quem agendou, quem fechou, e como devolver isso para a Meta trazer paciente melhor.
resposta: Para medir os leads do WhatsApp, cada conversa precisa chegar marcada com o anúncio de origem e ser acompanhada até o fim: agendou, compareceu, fechou. Quem vira paciente é devolvido para a Meta pela **API de Conversões**. Assim você para de rolar o WhatsApp no escuro, e a Meta aprende quem procurar.
pergunta: De onde veio o último paciente que fechou com você? Sabe responder sem abrir o WhatsApp?
publicado: 2026-12-11
atualizado: 2026-12-11
status: publicado
---

Pergunta rápida para o dono da clínica: de onde veio o último paciente que fechou com você?

Se a resposta envolveu abrir o WhatsApp e rolar, rolar, rolar até o dedo pedir férias... bem-vindo ao clube. É assim que a maioria das clínicas "mede" anúncio hoje: no feeling e no polegar.

## A Meta só enxerga até a porta

O anúncio de clique para WhatsApp mostra quantas **conversas começaram**. O que acontece depois (a pessoa respondeu? agendou? apareceu? pagou?) acontece dentro do seu WhatsApp, e a Meta não tem como saber.

Resultado: o Gerenciador comemora 80 conversas, a recepção diz que "ninguém fecha", e você fica no meio, tentando descobrir quem está mentindo.

Spoiler: ninguém. Só ninguém está medindo.

## Como saber de qual anúncio veio cada conversa?

Antes do rastreio, o método era um só: rolar o WhatsApp de forma infinita. E torcer para a secretária ter anotado "veio do Instagram" em algum lugar.

Com rastreio, cada conversa chega **com etiqueta**. Quando alguém clica no anúncio e chama a clínica, uma integração no WhatsApp registra de qual anúncio aquela pessoa veio. E nem precisa de site: o anúncio leva direto para a conversa, e a etiqueta vai junto.

A partir daí, você enxerga a jornada inteira:

1. **Chegou lead novo?** Aparece na hora, com o anúncio de origem.
2. **O que aconteceu com ele?** Respondeu, sumiu, pediu preço.
3. **Agendou?** Marcou avaliação ou consulta.
4. **Veio ao consultório?** Compareceu ou deu bolo.
5. **Comprou?** Fechou o procedimento, e por quanto.

É a diferença entre "acho que o anúncio está funcionando" e "esse anúncio trouxe 9 pacientes e aquele outro trouxe zero, então vamos desligar aquele outro".

Nas clínicas que eu atendo, isso roda no [Clinicmate](https://clinicmate.com.br), o CRM que eu uso com elas. O WhatsApp da clínica é conectado por QR Code, no mesmo número que ela já usa, sem trocar nada. Cada conversa que vem de anúncio já entra com a origem marcada, e o paciente anda pelas etapas: novo, qualificado, agendado, compareceu, pago.

A recepção trabalha numa tela só, e o dono abre o relatório sem precisar perguntar para ninguém.

*Transparência: o Clinicmate é um CRM que eu desenvolvi. Uso com os meus clientes, mas o método deste artigo funciona com qualquer CRM que registre a origem da conversa.*

## O pixel não entra no WhatsApp. A API de Conversões entra.

O pixel é um código que vive no **site**. Ele vê quem entrou na página e quem clicou no botão. Mas a conversa do WhatsApp não acontece no site. O pixel fica olhando uma porta pela qual ninguém passou.

A **API de Conversões** é o caminho de volta: em vez de esperar o pixel ver alguma coisa, o seu sistema avisa a Meta diretamente: "aquela pessoa que veio do anúncio X agendou" ou "fechou".

## Mande para a Meta só quem virou paciente

Aqui mora o pulo do gato.

Quando a Meta só sabe que alguém "começou conversa", ela vai buscar mais gente que começa conversa. E sabe quem adora começar conversa? Curioso, caçador de preço e gente que manda "oi" e some para sempre.

Quando você devolve **quem agendou e quem fechou**, a Meta aprende o seu estilo de paciente. Ela começa a entender quem tem que procurar e para de jogar para todo mundo.

O anúncio sai do modo "panfleto no semáforo" e entra no modo "convite com nome e sobrenome".

## Na prática: o mês de uma clínica com rastreio

Este é o relatório do Clinicmate de uma clínica que eu atendo, sem identificar quem é, num mês:

| Indicador | Resultado |
|---|---|
| Novos contatos | 60 |
| Fechamentos | 21 |
| Conversão de contato em fechamento | 35% |
| Ticket médio | R$ 1.260 |
| Receita | R$ 26.460 |

Repare: não tem "alcance", não tem "curtida", não tem "impressões". Tem contato, fechamento e dinheiro. É esse o número que vai para a reunião, e é com ele que se decide onde colocar a próxima verba.

Sem rastreio, essa mesma clínica teria só "60 conversas" no Gerenciador, e nenhuma ideia de quais delas viraram os R$ 26 mil.

Já tem os números do seu mês? Coloque na [calculadora para clínicas](/calculadora/) e veja quanto custou cada paciente.

## Os erros que mais derrubam o rastreio

Já vi de tudo. Os campeões:

- **Link quebrado.** O anúncio aponta para um link que não abre. Você paga o clique e o paciente bate numa parede.
- **Site que não abre ou demora.** Se a página leva uma eternidade para carregar, a pessoa desiste antes de chegar no botão do WhatsApp. E o rastreio nem chega a começar.
- **Etapa que ninguém marca.** O sistema mostra quem agendou se alguém registrar que agendou. Se a recepção não atualiza, a Meta fica sem a informação e volta a aprender errado.
- **Evento na hora errada.** Mandar "compra" quando a pessoa só pediu preço ensina a Meta a trazer mais gente que só pede preço.
- **Mandar dado demais.** Para a Meta vai só o sinal da conversão (agendou, fechou), com os dados de contato embaralhados por um código (hash) antes de sair. Nome de procedimento, diagnóstico ou qualquer informação de saúde do paciente não saem da clínica. Dado de saúde é sensível pela LGPD, e não precisa sair para o rastreio funcionar.

**Anúncio sem rastreio é como consultório sem prontuário: até funciona, mas ninguém sabe dizer o que deu certo.**
