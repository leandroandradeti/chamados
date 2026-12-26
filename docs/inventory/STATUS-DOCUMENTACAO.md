# Inventário e status da documentação

**Revisado em:** 2026-12-26  
**Objetivo:** registrar os Markdown existentes, sua utilidade e as divergências que precisam de manutenção. O código e os manifests atuais são a referência para o comportamento implementado; documentos de planejamento e encerramento são registros históricos.

## Inventário do repositório

| Documento | Situação | Seções relacionadas no README | Ação / ressalva |
|---|---|---:|---|
| [`README.md`](../../README.md) | Reestruturado nesta revisão | 1–48 | Documento de entrada e resumo; limitações e conflitos são explicitados. |
| [`STATUS-DOCUMENTACAO.md`](./STATUS-DOCUMENTACAO.md) | Criado nesta revisão | 29, 42, 48 | Inventário vivo; atualizar ao criar/revisar documentos do repositório. |
| [`QUICKSTART.md`](../guides/QUICKSTART.md) | Atualizado e organizado em `docs/guides/` | 30–35, 39–40 | Setup usa schema → migrate → seed; não promete credencial padrão. |
| [`SECURITY.md`](../../SECURITY.md) | Atualizado nesta revisão | 22–23, 47 | Removidos versões fictícias e canal/SLA inventados; política descreve limitações atuais. |
| [`AUDITORIA-HISTORICO-GIT-E-DADOS-SENSIVEIS.md`](../cybersecurity/AUDITORIA-HISTORICO-GIT-E-DADOS-SENSIVEIS.md) | Criado nesta revisão | 22, 38, 41, 47–48 | Varredura local, achados de aplicação, histórico e limitações; reescrita histórica aguarda autorização. |
| [`CHANGELOG.md`](../../CHANGELOG.md) | Histórico preservado | 29, 43–44 | Vai até 1.6.1, divergindo de `1.0.0` nos manifests; requer reconciliação. |
| [`SISTEMA-COMPLETO-RESUMO.md`](../archive/SISTEMA-COMPLETO-RESUMO.md) | Arquivado como documento histórico; não é fonte de verdade do estado atual | 14, 17, 29, 42, 48 | Contém afirmações antigas (incluindo contagens/percentuais de completude) não confirmadas pelo código atual e referência a diagrama que não está no repositório. |
| [`BACKLOG-SPRINT-01.md`](../BACKLOG-SPRINT-01.md) | Registro histórico | 42, 48 | Status de tarefas pode refletir o momento da sprint, não o código atual. |
| [`BACKLOG-SPRINT-02.md`](../BACKLOG-SPRINT-02.md) | Registro histórico | 42, 48 | Status de tarefas pode refletir o momento da sprint, não o código atual. |
| [`BACKLOG-SPRINT-03.md`](../BACKLOG-SPRINT-03.md) | Registro histórico | 42, 48 | Comparar com o encerramento da sprint; evitar interpretar checkboxes como estado atual. |
| [`BACKLOG-SPRINT-04.md`](../BACKLOG-SPRINT-04.md) | Registro histórico com status a reconciliar | 42, 48 | Há estados/checklists inconsistentes com outras evidências históricas; preservar até revisão de produto. |
| [`BACKLOG-SPRINT-05.md`](../BACKLOG-SPRINT-05.md) | Registro histórico com status a reconciliar | 42, 48 | Há estados/checklists inconsistentes com outras evidências históricas; preservar até revisão de produto. |
| [`BACKLOG-SPRINT-06.md`](../BACKLOG-SPRINT-06.md) | Planejamento histórico com pendências | 41–42, 48 | Registra itens pendentes, incluindo escopo tenant do software e atribuição/revogação de licenças; confirmar estado antes de priorizar. |
| [`SPRINT-01-ENCERRAMENTO.md`](../SPRINT-01-ENCERRAMENTO.md) | Registro histórico | 42, 48 | Não representa garantia de comportamento atual. |
| [`SPRINT-02-ENCERRAMENTO.md`](../SPRINT-02-ENCERRAMENTO.md) | Registro histórico | 42, 48 | Não representa garantia de comportamento atual. |
| [`SPRINT-03-ENCERRAMENTO.md`](../SPRINT-03-ENCERRAMENTO.md) | Registro histórico | 42, 48 | Não representa garantia de comportamento atual. |
| [`pull_request_template.md`](../../.github/pull_request_template.md) | Template operacional preservado | 45 | Usar o checklist existente ao abrir pull requests; não substitui teste/documentação. |

## Lacunas e divergências identificadas

- Referências antigas apontam para `docs/API.md`, `docs/INSTALLATION.md` e `docs/database-diagram.md`, arquivos que não existem no repositório.
- Documentos de sprint citam `ROADMAP-IMPLEMENTACAO.md` e `SMOKE-CHECKS.md`; esses arquivos também não foram encontrados.
- Não há especificação OpenAPI/Swagger, diagrama ER atual nem política de deploy/backup completa.
- Os manifests root/backend/frontend declaram versão `1.0.0`, enquanto o changelog chega a `1.6.1`. Não foi escolhida uma versão oficial por falta de evidência.
- `QUICKSTART.md` e `SECURITY.md` continham afirmações genéricas incorretas; foram alinhados ao setup e estado observados nesta revisão.
- `SISTEMA-COMPLETO-RESUMO.md` e checklists de sprint podem superestimar capacidades ou refletir estados antigos. Não foram reescritos para evitar apagar o registro histórico.
- Templates de referência foram consultados fora do repositório, em `C:\Users\lowsesh\Desktop\markdown\templates`; eles não são dependência do projeto nem foram copiados para cá. A estrutura solicitada veio de `C:\Users\lowsesh\Desktop\markdown\README.md`.

## Evidências de validação

- Aplicados `database/schema.sql`, `npm --prefix backend run migrate` e `npm --prefix backend run seed` em um banco PostgreSQL descartável; os três passos passaram. O banco temporário foi removido após a validação.
- O build do frontend passou durante a validação local anterior.
- Os scripts Jest existem, mas não foram encontrados arquivos de teste. `--passWithNoTests` permite sucesso sem testes.
- Os links Markdown relativos desta página apontam para os documentos listados no inventário; links externos não foram verificados como disponibilidade permanente.

## Próximas ações documentais

1. Confirmar versão do produto e alinhar os três manifests, changelog e workflow de release.
2. Criar uma especificação de API e um diagrama ER a partir do estado atual do schema.
3. Revisar os backlogs/encerramentos com responsáveis do projeto e marcar explicitamente itens obsoletos/concluídos.
4. Atualizar ou arquivar o resumo completo sem apagar seu valor histórico.
5. Definir suporte de versões, canal privado de segurança e processo de deploy/backup antes de declarar prontidão para produção.

