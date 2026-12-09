# Servidor de IA do SIGMA (opcional)

Sem este servidor, o chat do SIGMA responde sozinho, com temas cadastrados, de graça e offline.
Com ele, perguntas livres passam a ser respondidas pela IA (Claude, da Anthropic), usando os dados do cálculo aberto como contexto. Comandos ("gerar PDF", "fazer backup"...) e cálculos ("50 caixas") continuam sendo resolvidos no próprio navegador.

**Por que um servidor?** A chave da API não pode ficar dentro do `index.html`, que é público: qualquer pessoa poderia copiá-la e gastar seus créditos. O servidor guarda a chave em segredo e só repassa as perguntas.

## Custos

- **Cloudflare Workers:** o plano gratuito comporta até 100 mil pedidos por dia.
- **API do Claude:** cobrada por uso (tokens). O modelo padrão é o `claude-opus-5-5` (US$ 4 por milhão de tokens de entrada e US$ 20 por milhão de saída), com esforço `low`, adequado para um chat de ajuda. Para gastar menos, troque `MODELO` no `wrangler.toml` por `claude-haiku-5-5` (US$ 0,10 / US$ 0,50 por milhão).
- Defina um limite de gastos no console da Anthropic.

## Instalação (uma vez)

Requisitos: Node.js 18 ou mais recente, conta gratuita na Cloudflare e uma chave da API em **platform.claude.com**.

1. Dentro desta pasta, instale as dependências:
   ```bash
   npm install
   ```
2. Edite `wrangler.toml`: em `ORIGENS_PERMITIDAS`, coloque o endereço onde o SIGMA está publicado (ex.: `https://seu-usuario.github.io`). Só esses sites poderão usar o servidor.
3. Entre na sua conta da Cloudflare:
   ```bash
   npx wrangler login
   ```
4. Cadastre a chave da API como segredo (ela é pedida no terminal e não fica em nenhum arquivo):
   ```bash
   npx wrangler secret put ANTHROPIC_API_KEY
   ```
5. Publique:
   ```bash
   npm run deploy
   ```
   O terminal mostra o endereço do servidor, algo como `https://sigma-ia.SEU-SUBDOMINIO.workers.dev`.

## Ligar no SIGMA

No chat do SIGMA, clique no botão de **varinha mágica** no topo e cole o endereço do servidor. Para desligar, clique de novo e deixe o campo vazio (ou digite `desativar ia` no chat). A configuração fica salva só no navegador de quem a fez.

## Segurança

- O servidor só aceita pedidos vindos dos endereços em `ORIGENS_PERMITIDAS`.
- Cada conversa enviada é limitada a 20 mensagens de até 4.000 caracteres.
- As perguntas do chat são enviadas à Anthropic para gerar a resposta. Avise os usuários e evite que digitem dados pessoais ou sigilosos.
