 # STEP — Livro de mudanças e dependências

Use este arquivo para acompanhar funcionalidades que precisam de uma nova implementação no frontend, de um contrato de API ou de mudanças no backend. Registre a data, um nome curto, o estado atual e as dependências; atualize o estado quando cada parte for entregue.

## Registro de mudanças

### 2026-12-06 — Produtos recentes do usuário

- **Estado:** página e integração frontend preparadas; endpoint do backend pendente.
- **Objetivo:** mostrar até dez produtos mais recentemente cadastrados pelo usuário autenticado, em ordem decrescente de criação, com atalhos para visualizar ou abrir a edição.
- **Frontend:** página `src/features/estoque/pages/ProdutosRecentesPage.tsx`, rota `/produtos/recentes`, item de navegação e serviço `getProdutosRecentes`.
- **Contrato de API proposto:** `GET /produtos/recentes?limite=10`, protegido por Bearer token. O backend identifica o usuário pelo principal autenticado — não recebe `usuarioId` do cliente — e retorna somente produtos criados por ele, ordenados por `dataCriacao` decrescente. `limite` deve aceitar valores de 1 a 50.
- **Resposta esperada:** array de `{ id, nome, codigo, codigoAdicional?, ativo, dataCriacao }`, com `dataCriacao` em ISO-8601. O modelo atual de produto não fornece data de criação nem autoria, então o contrato não pode ser substituído com segurança por `GET /produtos`.
- **Backend:** implementar a consulta por autor e ordenação/limite; garantir que a lista não exponha produtos de outros usuários. A tentativa local em 2026-12-06 recebeu HTTP 400 porque, sem uma rota específica, o backend interpreta `recentes` como o `{id}` de `GET /produtos/{id}`. Registrar o handler de `GET /produtos/recentes` e confirmar formato/limite do DTO antes de integrar em ambiente compartilhado.
- **Edição:** o atalho já encaminha para `/produtos/:produtoId/editar`, mas essa tela continua sendo placeholder. Para salvar alterações, implementar formulário/schema no frontend e confirmar um contrato autenticado de atualização (por exemplo, `PUT /produtos/{produtoId}` com `ProdutoRequestDTO`); não há método de atualização no cliente hoje.

## Páginas e fluxos ainda em desenvolvimento

### Edição de produto

- **Local:** `src/features/estoque/pages/EditarProduto.tsx` e rota `/produtos/:produtoId/editar`.
- **Falta:** carregar dados do produto, permitir edição com validação Zod e persistir alterações.
- **Dependências:** definir campos editáveis e regras no frontend; confirmar método, URL, payload, resposta e erros de validação do endpoint de atualização no Spring; criar o serviço de atualização e invalidar as queries de produto/listagem após sucesso. A rota já existe.

### Histórico de alterações do produto

- **Local:** `src/features/estoque/pages/HistoricoProduto.tsx` e rota `/produtos/:produtoId/historico`.
- **Falta:** exibir eventos auditáveis do produto; não é o mesmo que a lista de produtos recentes.
- **Dependências:** contrato autenticado para consultar eventos por produto (proposta: `GET /produtos/{produtoId}/historico`), com data/hora, autor, tipo de evento e resumo/campos alterados; persistência desses eventos no backend; DTO e serviço no cliente. A rota já existe.

### Dashboard

- **Local:** seção `Dashboard` em `src/shared/hooks/useAppLayout.ts`.
- **Falta:** definir e criar a página; a seção do menu atualmente não tem rota nem tela.
- **Dependências:** decidir indicadores e permissões; depois identificar serviços/contratos necessários (por exemplo, resumo de estoque) e adicionar a rota em `src/app/routes/AppRoutes.tsx`.

## Convenção de atualização

- Anote a data da decisão/implementação, não uma data estimada de conclusão.
- Separe o que já existe no cliente do que ainda precisa ser confirmado ou desenvolvido no backend.
- Não marque uma integração como concluída enquanto o contrato não tiver sido confirmado e exercitado.