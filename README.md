# SIGMA — Sistema de Gestão e Mensuração Arquivística

![SIGMA — Sistema de Gestão e Mensuração Arquivística](public/og-image.png)

**Acesse:** https://sigma-arquivologia.web.app

O SIGMA é uma ferramenta web gratuita que estima as dimensões físicas de acervos arquivísticos em suporte papel: **metros lineares, caixas, estantes, prateleiras, peso, volume, área e carga no piso**. Foi desenvolvido como Trabalho de Conclusão de Curso em Arquivologia e evoluiu para a versão 2.0.

Funciona no navegador do computador e do celular, pode ser instalado como aplicativo e funciona sem internet. Não tem cadastro: os dados ficam somente no aparelho de quem usa.

## Funcionalidades

- **Cálculo a partir de qualquer dado conhecido:** metros lineares, caixas, estantes, área disponível, volume ou peso.
- **Parâmetros ajustáveis**, com valores de referência do Arquivo Nacional (50 kg e 0,08 m³ por metro linear) e **calibração com amostra** do acervo real.
- **Vários levantamentos** (setores, depósitos, salas) e **relatório consolidado** da instituição.
- **Levantamento por tipo de acervo:** caixas, documentos empilhados, encadernados, fichários e gavetas, pacotes e montes.
- **Projeção de crescimento** com gráfico e aviso de quando a capacidade das estantes se esgota.
- **Destinação do acervo** (eliminação, guarda intermediária e permanente), conforme a tabela de temporalidade.
- **Estimativa de digitalização** (folhas, imagens, armazenamento e prazo) e **estimativa de custos**.
- **Simulação da sala**, com a planta das estantes vista de cima.
- **Relatórios técnicos em PDF**, com texto real, gráficos e parecer automático.
- **Assistente (chat)** que calcula, explica conceitos de arquivologia e executa comandos; modo IA opcional.
- **Histórico** exportável para Excel e **backup** completo dos dados.
- **Tutoriais em vídeo** com legendas e **manual de uso** integrado.

## Acessibilidade

Desenvolvido segundo as diretrizes da **WCAG 2.1 (nível AA)** e do **eMAG**:

- tradução para Libras com **VLibras**;
- alto contraste, ajuste do tamanho do texto, fonte legível e modo sem animações;
- leitura do resultado em voz alta e ditado por voz no chat;
- navegação completa por teclado (Alt+1, Alt+2, Alt+3) e compatibilidade com leitores de tela;
- vídeos legendados, com passo a passo em texto.

## Estrutura do repositório

```
public/            O site publicado
├── index.html     Todo o sistema (página, estilos e código)
├── sw.js          Service worker (uso sem internet)
├── manifest.webmanifest
├── og-image.png   Imagem de prévia ao compartilhar o link
├── icons/         Ícones do aplicativo
└── videos/        Tutoriais em vídeo, capas e roteiros de narração
servidor-ia/       Servidor opcional do modo IA (Cloudflare Workers + API do Claude)
docs/              Manual de uso em PDF e material de divulgação (QR Code e cartaz)
firebase.json      Configuração da hospedagem no Firebase
```

## Como usar no computador (sem instalar nada)

Baixe o repositório e abra `public/index.html` no navegador. O modo offline, a instalação como aplicativo e o VLibras funcionam apenas com o site publicado em um endereço `https://`.

## Como publicar (Firebase Hosting)

Requisitos: [Node.js](https://nodejs.org) e a ferramenta do Firebase.

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

O projeto usado é configurado no arquivo `.firebaserc` (não incluído aqui). Para publicar em outro projeto, rode `firebase use --add` e ajuste o campo `"site"` no `firebase.json`.

**A cada nova versão**, aumente o número em `const VERSAO = 'sigma-vN'` no arquivo `public/sw.js`, para que os aparelhos com o aplicativo instalado recebam a atualização.

## Modo IA (opcional)

O chat responde sozinho, sem internet. O modo IA permite respostas livres usando a API do Claude, por meio de um servidor próprio. As instruções estão em [`servidor-ia/LEIAME.md`](servidor-ia/LEIAME.md).

## Privacidade

O SIGMA não tem cadastro, cookies de rastreamento ou estatísticas de acesso. Todos os dados ficam no navegador de quem usa e podem ser exportados ou apagados a qualquer momento. Com o modo IA ligado, o texto das perguntas do chat e um resumo do cálculo são enviados ao servidor de IA configurado.

## Fundamentação e referências

- ARQUIVO NACIONAL (Brasil). **Manual de identificação de acervos documentais para transferência e/ou recolhimento aos arquivos públicos**. Rio de Janeiro: Arquivo Nacional, 1985.
- ARQUIVO NACIONAL (Brasil). **Dicionário brasileiro de terminologia arquivística**. Rio de Janeiro: Arquivo Nacional, 2005.
- BRASIL. Lei nº 8.159, de 8 de janeiro de 1991. Dispõe sobre a política nacional de arquivos públicos e privados e dá outras providências.
- CONSELHO NACIONAL DE ARQUIVOS (Brasil). Resolução nº 40, de 9 de dezembro de 2014.
- BRASIL. Decreto nº 10.278, de 18 de março de 2020.
- BRASIL. Lei nº 13.709, de 14 de agosto de 2018 (LGPD).
- BRASIL. **eMAG: Modelo de Acessibilidade em Governo Eletrônico**. Versão 3.1. Brasília, 2014.
- W3C. **Web Content Accessibility Guidelines (WCAG) 2.1**. 2018.

## Tecnologias

HTML, CSS e JavaScript puros, sem framework. Bibliotecas: [jsPDF](https://github.com/parallax/jsPDF) (relatórios), [Font Awesome](https://fontawesome.com) (ícones) e [VLibras](https://www.gov.br/governodigital/pt-br/vlibras) (Libras). Hospedagem no Firebase Hosting.

## Autor

Desenvolvido por **Jessé Nascimento Gomes**.

- Versão 1.0: apresentada no Trabalho de Conclusão de Curso em Arquivologia.
- Versão 2.0: dezembro de 2026.
