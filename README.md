# Mônica Lyra — Beauté & Esthétique

Site institucional estático, feito com HTML semântico, CSS e JavaScript nativo. O layout e a identidade visual existentes foram preservados; a estrutura agora separa conteúdo, estilos e comportamentos para facilitar manutenção.

## Estrutura

```text
index.html
assets/
  css/
    style.css
    responsive.css
    components.css
    assistant-chat.css
  icons/
    favicon.svg
  js/
    main.js
    navigation.js
    animations.js
    forms.js
    assistant-chat.js
    experiences-carousel.js
    procedure-journey.js
    space-mosaic.js
pages/
  politica-de-privacidade.html
  termos-de-uso.html
robots.txt
README.md
.gitignore
```

As fotografias ilustrativas são servidas pelo Unsplash e as fontes pelo Google Fonts. Por isso, esses recursos dependem de conexão à internet. Imagens oficiais podem ser adicionadas em `assets/images/`; fotos autorizadas de experiências devem ficar em `imagens/experiencias/`.

## Como executar

- Abra `index.html` diretamente em um navegador; ou
- Publique a pasta do projeto como site estático no Netlify.

Não há compilação, instalação de pacotes, banco de dados ou servidor de aplicação necessários.

### Transição cinematográfica entre marcas

As páginas compartilham o overlay em `assets/css/preloader.css` e o controlador `assets/js/brand-transition.js`. O bootstrap síncrono `assets/js/brand-transition-bootstrap.js` define o estado e a marca de destino no `<head>`, antes da primeira pintura. A navegação progride pelos estados `idle`, `covering`, `covered`, `navigating`, `loading`, `revealing` e `complete`; a cortina cobre a página antes da navegação e se recolhe para revelar a Hero de destino.

O controlador aguarda a imagem principal e a logo (incluindo decodificação quando suportada), fontes e folhas de estilo críticas. O anel reflete apenas recursos confirmados; erros são informados e um limite de segurança evita bloqueio indefinido. `sessionStorage` preserva a continuidade visual entre documentos, com parâmetros temporários na URL como fallback quando o armazenamento não estiver disponível. A transição respeita movimento reduzido, foco, teclado, links modificados, navegação pelo histórico e restauração via bfcache. A tela de entrada de primeiro acesso é exibida no máximo uma vez por marca e por sessão.

## Funcionalidades

- Navegação por âncoras e menu mobile acessível por teclado.
- Alternância entre Esthétique e Beauté com transição cinematográfica e tela de entrada identificada para cada marca.
- Carrossel de procedimentos que agrupa automaticamente os cards em páginas de cinco, com filtros por objetivo estético e informações individuais em janelas acessíveis.
- Animações discretas de entrada ao rolar a página, respeitando a preferência de movimento reduzido do sistema; os efeitos cinematográficos de parallax permanecem ativos.
- Seção editorial da jornada de atendimento com linha do tempo e etapas editáveis em `assets/js/procedure-journey.js`.
- Mosaico editorial do espaço com transições sequenciais entre fotografia e palavras; pausa fora da tela.
- Tratamentos, ilustrações e a logo atual usam versões WebP.
- Transição compartilhada entre Esthétique e Beauté, com cortina cinematográfica, monitoramento de recursos críticos e revelação coordenada das Hero Sections.
- Formulário com validação nativa de nome, e-mail e mensagem.
- Ano do rodapé atualizado automaticamente.
- Links de WhatsApp preparados para ativação após configurar o telefone.
- Assistente virtual sem backend, com consulta ao catálogo existente, descoberta por palavras-chave e encaminhamento contextual ao WhatsApp.
- Carrossel Swiper de experiências com fotos estáticas de antes e depois lado a lado; cartões-modelo são claramente sinalizados para substituição por conteúdo autorizado.
- Páginas informativas preliminares de privacidade e termos.

### Assistente virtual

O botão flutuante é implementado por `assets/js/assistant-chat.js` e `assets/css/assistant-chat.css`, nas páginas do site. A conversa acontece apenas no navegador e não usa IA. Com autorização da visitante, o chat também conduz o pré-cadastro com os mesmos campos do formulário de contato; os dados ficam temporariamente na memória da página e são incluídos em uma mensagem pré-preenchida do WhatsApp para revisão. O site não armazena as respostas nem envia a mensagem automaticamente. Informações sobre horários e endereço só são exibidas quando confirmadas no conteúdo do site; preços, disponibilidade, contraindicações e dúvidas individuais são encaminhados à Mônica.

O catálogo continua sendo mantido em `assets/js/treatments.js`. Esse arquivo também o disponibiliza para o chat, que usa os textos e as imagens cadastrados ali. Para os filtros da página Esthétique, associe cada procedimento a uma ou mais categorias pela propriedade `categories`; as opções e seus rótulos ficam centralizados no array `treatmentFilters` no mesmo arquivo. Uma opção sem procedimentos associados não é exibida. Ao incluir um tratamento, associe seu `id` a um grupo em `treatmentCategories` e, se apropriado, a palavras-chave em `needMatches` dentro de `assistant-chat.js`. Os serviços Beauté confirmados e suas palavras-chave são mantidos em `beautyServices` e `needMatches`. O telefone não é duplicado no chat: ele é lido de `assets/js/main.js`.

### Experiências e resultados

Os três cartões iniciais da lista `experiences` em `assets/js/experiences-carousel.js` são apenas modelos: as áreas de imagem e os textos entre colchetes precisam ser substituídos, e não representam clientes, procedimentos, resultados ou depoimentos reais. Cada cartão mostra as fotos estáticas de antes e depois lado a lado, sem comparador interativo. Para publicar uma experiência, coloque as fotos autorizadas de antes, depois e, opcionalmente, perfil em `imagens/` e substitua um dos modelos por um registro como:

```js
{
    id: "experiencia-01",
    authorized: true,
    beforeImage: "imagens/experiencias/antes-01.webp",
    afterImage: "imagens/experiencias/depois-01.webp",
    beforeAlt: "Descrição objetiva da foto de antes",
    afterAlt: "Descrição objetiva da foto de depois",
    procedure: "Nome confirmado do procedimento",
    detail: "Informação complementar confirmada", // opcional
    clientName: "Identificação autorizada", // opcional
    age: "Idade autorizada", // opcional
    profileImage: "imagens/experiencias/perfil-01.webp", // opcional
    rating: 5, // opcional; somente avaliação real
    testimonial: "Relato fornecido pela cliente" // opcional
}
```

Remova `demo: true` do cartão-modelo e defina `authorized: true` somente após obter autorização para publicar as imagens e as informações. Use fotos próprias da mesma cliente, com enquadramento e iluminação comparáveis, e não as altere digitalmente. Avaliações, idade e depoimento devem ser incluídos apenas quando reais e autorizados. Os controles do Swiper aparecem automaticamente com mais de um cartão.

### Formulário

O formulário atual **não envia nem armazena dados**. A validação acontece somente no navegador e a interface informa essa limitação. Antes da publicação, conecte-o a um provedor de formulários estáticos (por exemplo, Netlify Forms ou Formspree) ou a um endpoint próprio, implemente o tratamento de sucesso e erro e revise os textos de privacidade.

### WhatsApp e redes sociais

Configure o telefone internacional, somente com dígitos, na constante `whatsappPhone` em `assets/js/main.js` (exemplo de formato: código do país + DDD + número). Os botões passam a apontar para o WhatsApp somente quando um número válido for informado. O perfil social ainda precisa ser confirmado e vinculado no rodapé.

## Bibliotecas e serviços

- Bibliotecas JavaScript: nenhuma.
- Fontes: Google Fonts (Italiana, Italianno e Manrope, com DM Sans como alternativa).
- Fotografias provisórias: Unsplash.

## Antes de publicar

- Confirmar nome/registro profissional, serviços, contatos, endereço e redes sociais.
- Substituir ou aprovar as imagens ilustrativas e validar o logotipo final.
- Integrar e testar o formulário; revisar aviso de privacidade e termos com base na operação real.
- Confirmar licenças e créditos dos materiais visuais usados.
- Adicionar `sitemap.xml` depois de definir o domínio público, usando URLs absolutas corretas; o domínio ainda não foi informado.
- Revisar metadados sociais e testar a versão implantada.

Não há backend, PostgreSQL, autenticação ou agendamento implementados. A separação atual permite adicionar uma API ou serviço futuro sem introduzir frameworks no frontend.
