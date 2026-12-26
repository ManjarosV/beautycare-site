# Studio Sarah Novaes Beauty

Site institucional e de agendamento do **Studio Sarah Novaes Beauty**, estúdio de cílios, sobrancelhas e spa dos lábios em Trindade (GO). O projeto foi pensado para apresentar o studio com clareza, transmitir confiança e levar a pessoa direto para a ação principal: agendar um horário pelo WhatsApp.

<p align="center">
  <img src="docs/preview.png" alt="Prévia da página inicial do Studio Sarah Novaes Beauty" width="100%">
</p>

## Sobre o projeto

**Contexto.** O studio precisava de uma presença digital simples, bonita e objetiva: mostrar os serviços, reforçar a identidade da marca e facilitar o agendamento sem fricção.

**O que o site entrega.**
- Página inicial com proposta de valor, chamada para ação e identidade visual do studio.
- Seções de serviços, diferenciais, valores, galeria, depoimentos e localização.
- Fluxo de agendamento que monta a mensagem e abre o WhatsApp com os dados do pedido.
- Área da profissional (painel) para configurar agenda, serviços, horários e gerar resumo do dia.
- Layout responsivo, com leitura confortável no celular e no desktop.
- Ajustes de acessibilidade e experiência (tema claro/escuro, foco visível, textos e contraste).

## Destaques

- **Ação principal em primeiro plano:** botão de agendamento visível logo na dobra inicial.
- **Agendamento guiado:** serviço → data → horário → confirmação no WhatsApp, com resumo pronto.
- **Identidade visual própria:** paleta rosé/berry, tipografia elegante e detalhes inspirados na marca (incluindo a animação da borboleta na abertura).
- **Informação prática:** localização, horário de atendimento e contato direto.

## Tecnologias

- HTML5
- CSS3
- JavaScript (vanilla)
- PWA/manifest (painel da profissional)

## Como rodar localmente

Por ser um site estático, não precisa de build.

1. Clone o repositório:
   ```bash
   git clone https://github.com/ManjarosV/beautycare-site.git
   ```
2. Abra o arquivo `index.html` no navegador  
   (ou use uma extensão como Live Server no VS Code para recarregar automaticamente).

## Estrutura

```text
beautycare-site/
├── index.html          # Site principal
├── painel.html         # Painel da profissional (agenda/configurações)
├── css/
│   ├── style.css       # Estilos do site
│   └── painel.css      # Estilos do painel
├── js/
│   ├── app.js          # Interações e fluxo de agendamento
│   ├── agenda-config.js
│   └── painel.js
├── images/             # Fotos e assets
├── docs/
│   └── preview.png     # Imagem de prévia (README)
├── manifest.webmanifest
├── manifest-painel.webmanifest
└── sw.js
```

## Publicação

- **Site:** https://manjarosv.github.io/beautycare-site/
- **Repositório:** https://github.com/ManjarosV/beautycare-site

## Status

Projeto ativo e em evolução.
