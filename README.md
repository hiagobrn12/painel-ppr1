# Painel PPR – Performance de Obra

Dashboard onepage (React) com KPIs, barra ponderada e filtro por unidade.

## Rodar localmente

```bash
npm install
npm start
```

## Publicar no GitHub Pages

Edite `package.json` e troque `seuusuario` pelo seu usuário do GitHub.

```bash
npm run deploy
```

Seu painel ficará disponível em:
```
https://seuusuario.github.io/painel-ppr
```

## Onde editar dados

- Arquivo: `src/App.jsx`
  - Seção **DADOS_POR_UNIDADE**: substitua pelos valores reais.
  - Seção **INDICADORES**: ajuste metas, pesos, unidades e `linkBase`.
