# O Bohemio · Cardápio digital

Site estático do cardápio do **O Bohemio Bar e Restaurante**. Sem banco de dados: publicado na Vercel direto deste repositório.

## Como alterar o cardápio

Tudo fica em [`assets/cardapio.js`](assets/cardapio.js):

- **Preço:** troque o número em `precos` (em reais, ex.: `38` ou `14.5`).
- **Esgotado:** adicione `"esgotado": true` no item.
- **Novo item:** copie um item existente e mude `nome`, `precos` e `desc`.
- **Telefone, Instagram e cartões:** no bloco `restaurante`, no topo do arquivo.

Salvou no GitHub, a Vercel publica a nova versão em menos de 1 minuto.

## Estrutura

- `index.html`: página
- `assets/style.css`: visual (cores e fontes do cardápio impresso)
- `assets/app.js`: busca, abas e prato do dia
- `assets/cardapio.js`: itens e preços
- `assets/logo.webp`: logo
