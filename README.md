# O Bohemio · Cardápio digital 3D

Site do cardápio do **O Bohemio Bar e Restaurante**: abertura com o logo em medalhão 3D,
capítulos cinematográficos (Cafés & lanches, Pratos, Porções & lanches, Sobremesas, Bebidas)
com objetos 3D em three.js e o cardápio completo em cards. Sem banco de dados: só GitHub + Vercel.

## Mudar itens e preços
Edite **`public/cardapio.js`** (o próprio arquivo explica o formato) e salve no GitHub.
A Vercel publica a nova versão sozinha em ~1 minuto.

## Rodar localmente
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Estrutura
- `index.html` — página
- `src/main.ts` — cena 3D, câmera guiada pela rolagem, cardápio, busca
- `public/logo.png` — logo oficial (fundo transparente); `logo-1024.webp`/`logo-320.webp` são as versões usadas no site
- `src/objects.ts` — medalhão, xícara, caneca de chopp, partículas
- `src/engine.ts` — pratos 3D procedurais
- `public/cardapio.js` — dados do cardápio

Na Vercel: framework **Vite**, build `npm run build`, saída `dist`.
