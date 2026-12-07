# ERP Client

ERP Client é uma aplicação web construída com React, TypeScript e Vite.

## Arquitetura e estrutura

- `src/main.tsx`: ponto de entrada; monta a aplicação.
- `src/app`: composição global, rotas, provedores, contexto e infraestrutura HTTP. As rotas conectam URLs às telas das funcionalidades.
- `src/features`: funcionalidades organizadas por domínio. Cada domínio mantém suas telas, componentes, hooks, serviços, schemas e tipos próximos entre si.
- `src/features/estoque/pages`: telas de estoque conectadas às rotas, incluindo pesquisa, cadastro, consulta do produto e localizações.
- `src/features/estoque/adicionar` e `src/features/estoque/pesquisa`: componentes, hooks e tipos específicos dos respectivos fluxos.
- `src/features/autenticacao`: telas e serviços de autenticação.
- `src/shared`: elementos sem regra de negócio de um domínio específico, como componentes de UI, layouts, utilitários e constantes reutilizáveis.

### Direção das dependências

- `app` pode compor funcionalidades e configurar infraestrutura da aplicação; não deve concentrar regras de negócio de estoque ou autenticação.
- `features` contém a lógica e as telas do domínio e pode reutilizar recursos genéricos de `shared`.
- `shared` não deve depender de funcionalidades específicas.
- Mantenha serviços, hooks e tipos junto à funcionalidade que os utiliza; mova para `shared` somente quando forem realmente reutilizáveis entre domínios.

## Convenções

- Use `.tsx` para arquivos com JSX e `.ts` para lógica, tipos, serviços e schemas sem JSX. Alguns arquivos legados ainda precisam ser padronizados.
- Use o alias `@/` para imports a partir de `src`.
- Prefira imports entre funcionalidades por interfaces públicas e evite compartilhar componentes internos de outra funcionalidade.

## Desenvolvimento

```powershell
npm install
npm run dev
```

Outros scripts disponíveis: `npm run lint`, `npm run build` e `npm run preview`.

## Fluxo de cadastro de produtos

1. `AdicionarProduto` valida e cria o produto.
2. `AdicionarProdutoLocalizacoes` permite selecionar localizações ativas existentes ou criar novas localizações.
3. `AdicionarProdutoQuantidades` valida e cria uma entrada de estoque por localização selecionada.

Os formulários usam schemas Zod do domínio (`produto.schemas`, `localizacao.schemas` e `estoque.schemas`) junto ao `react-hook-form`. Os IDs de localização seguem na URL entre etapas para manter a seleção ao atualizar a página.

### Rotas de estoque

- `/produtos/pesquisar`: pesquisa produtos; o menu de ações permite abrir detalhes, edição ou histórico.
- `/produtos/recentes`: lista os produtos recentes do usuário; depende do endpoint autenticado `GET /produtos/recentes?limite=10` documentado em `STEP.md`.
- `/produtos/adicionar`: cadastro do produto; a seleção e a criação de categorias acontecem na página `/categorias`.
- `/categorias`: lista, seleciona e permite criar categorias para o cadastro de produto.
- `/produtos/:produtoId`: consulta os dados do produto, categoria, estoques e códigos de localização usando os serviços existentes.
- `/localizacoes`: lista e permite cadastrar localizações.
- `/produtos/:produtoId/editar` e `/produtos/:produtoId/historico`: rotas disponíveis com aviso de pendência; veja `STEP.md` para os contratos e implementações que faltam.

As telas usam os componentes locais em `src/shared/components/ui` e o layout compartilhado do estoque. Notificações globais são fornecidas pelo `ToastContextProvider`, sem dependência do Fluent UI.
