# Padrão de pasta de componentes

## Estrutura base

Todo componente vive em uma pasta com seu nome e segue esta estrutura:

```
component-name/
  index.tsx       ← sempre presente, exporta o componente
  types.ts        ← tipos específicos do componente (props, refs)
  adapters.ts     ← conversões de dados (form → DTO, entity → form)
  columns.tsx     ← definição de colunas (apenas em tabelas)
```

Arquivos opcionais: só crie se o componente precisar deles.

---

## Sub-componentes exclusivos

Quando um componente possui um sub-componente que **só existe no contexto dele**, o sub-componente fica como arquivo irmão do `index.tsx`:

```
site-tab-content/
  index.tsx
  site-form-section.tsx   ← sub-componente exclusivo, arquivo plano
```

### Quando criar uma subpasta `components/`?

Só quando houver **múltiplos** sub-componentes acumulando na pasta e promovê-los para o nível de `feature/components/` não fizer sentido semântico.

```
vehicles-table/
  index.tsx
  types.ts
  adapters.ts
  columns.tsx
  components/              ← justificado se houver vários sub-componentes
    vehicle-delete-dialog/
      index.tsx
```

Na dúvida, prefira o arquivo plano — a subpasta `components/` adiciona profundidade sem ganho real para um único sub-componente.

---

## Promover para `feature/components/`

Se um sub-componente começar a ser referenciado por mais de um componente da feature, promova-o para `feature/components/`:

```
sites/components/
  site-tab-content/
    index.tsx
    site-form-section.tsx
  site-form/               ← promovido pois é usado por site-form-section
    index.tsx
    types.ts
    adapters.ts
  sites-table/
    index.tsx
    ...
```

---

## Resumo

| Situação | Onde colocar |
|---|---|
| Componente da feature | `feature/components/component-name/` |
| Sub-componente exclusivo de um pai | arquivo irmão do `index.tsx` do pai |
| Múltiplos sub-componentes no mesmo pai | `component-name/components/sub-name/` |
| Sub-componente usado por mais de um componente | `feature/components/` |
