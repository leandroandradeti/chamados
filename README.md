# README.md — Chamados TI

Sistema web de gestão de chamados de TI e inventário de ativos (ITSM/ITAM).

**Tecnologias:** React, Node.js, Express, Sequelize e PostgreSQL.

**Resumo documental:** visão funcional e técnica, instalação local, operação e links para a documentação complementar.

**Revisado em:** 2026-12-26.

**Avisos:** projeto em evolução; não há política de suporte de versões nem evidência de prontidão para produção. Credenciais, cobertura de testes, integrações e pendências estão descritas abaixo.

![Dashboard do Chamados TI](./docs/screenshots/dashboard-operacional.png)

## Parte A — Visão geral do produto

### A.1 Cabeçalho e tecnologias

Aplicação ITSM/ITAM com frontend React e API REST em Express, persistência PostgreSQL via Sequelize. O CI usa Node.js 20; o schema declara PostgreSQL 14+.

### A.2 Resumo executivo

O sistema reúne atendimento de chamados, acompanhamento de SLA, inventário de ativos, gestão de clientes e operações administrativas. A implementação é um monólito modular dividido entre `frontend/` e `backend/`.

### A.3 Visão do sistema

A captura acima apresenta a interface operacional do dashboard. Os números exibidos refletem os dados registrados no ambiente em uso e não devem ser interpretados como indicadores validados de uma implantação específica.

### A.4 Características principais

- Chamados com histórico, comentários, atribuição, transferência e ciclo de resolução.
- Regras e eventos de SLA, com métricas e alertas.
- Cadastro e movimentação de ativos, software e licenças.
- Clientes e estrutura organizacional.
- Administração, RBAC e contexto multi-tenant.
- API de conhecimento disponível no backend; não há tela correspondente registrada em `frontend/src/App.js`.

## Parte B — Documentação funcional

### 1. Identificação do projeto

- **Nome:** Chamados TI.
- **Repositório:** [leandroandradeti/chamados-ti](https://github.com/leandroandradeti/chamados-ti).
- **Domínio:** IT Service Management e IT Asset Management.
- **Responsável ou equipe de produto:** não identificado no repositório.

### 2. Visão geral

Usuários autenticados operam chamados, ativos, clientes e recursos administrativos por uma interface web. O backend fornece endpoints REST e persiste os dados em PostgreSQL.

### 3. Problema que o sistema resolve

Centraliza registros de suporte técnico e inventário que, sem uma ferramenta comum, poderiam ficar distribuídos entre planilhas, mensagens e controles locais. Essa é a finalidade inferida dos módulos implementados, não uma métrica de impacto validada.

### 4. Escopo e público-alvo

**Incluído:** atendimento de TI, técnicos, gestores, solicitantes, administração e controle de ativos/clientes. **Não identificado:** implantação organizacional, metas operacionais, acordos de suporte do produto ou validação com usuários finais.

### 5. Módulos e funcionalidades

| Módulo | Situação identificada |
|---|---|
| Dashboard e meus chamados | Implementados no frontend e backend. |
| Chamados | Listagem, abertura, detalhe e ações operacionais implementadas. |
| Inventário | Ativos, detalhe, catálogo de software e licenças presentes no frontend. |
| Clientes | Listagem e cadastro de clientes; API também expõe unidades, departamentos e centros de custo. |
| Administração | Configurações, áreas, grupos técnicos e logs presentes no frontend. |
| Base de conhecimento | Rotas e controllers no backend; interface de usuário não identificada no roteador React. |
| API externa | Rotas de consulta/criação protegidas por `X-API-Token`; validar as limitações descritas na seção 26 antes de integrar. |

### 6. Tipos de solicitações ou operações

A tela de abertura de chamados oferece categorias como redes, software, e-mail, hardware, impressora, acesso, VPN, telefonia e outros. O backend também permite operações de inventário, clientes e administração.

### 7. Fluxos operacionais

1. Usuário entra com e-mail e senha.
2. Solicitante abre o chamado com tipo, prioridade e status.
3. Equipe consulta, atribui, transfere ou comenta o registro.
4. O atendimento pode ser pausado, retomado, resolvido, fechado ou reaberto.
5. Histórico e eventos de SLA são consultáveis pelas rotas correspondentes.

O fluxo depende dos registros ativos de tipos, status e prioridades no banco.

### 8. Regras de negócio

- Chamados exigem tipo, status, prioridade, solicitante, título e descrição conforme o modelo e validações.
- Atribuição e alterações operacionais verificam a existência do chamado e regras de transição.
- O prazo de SLA pode ser resolvido por regra condicional e por SLA padrão do tipo.
- Consultas dos módulos protegidos passam pelo middleware de autenticação e resolução de tenant.
- Cadastro de ativo exige código, nome, tipo e status; movimentação registra motivo e histórico.
- Os detalhes variam por endpoint; consulte os controllers antes de assumir regras não descritas aqui.

### 9. Aprovações e responsabilidades, quando aplicável

O modelo de tipo de chamado possui o campo `requer_aprovacao`, e a base de conhecimento possui aprovação de comentários. Um fluxo geral de aprovação de chamados ponta a ponta não foi confirmado no frontend; validar antes de anunciar essa capacidade.

### 10. Status e ciclo de vida

O enum de status do chamado contém `aberto`, `em_andamento`, `aguardando`, `resolvido`, `fechado` e `cancelado`. Os nomes exibidos e a sequência efetiva dependem dos registros/configuração. As operações de pausa e retomada são estados adicionais do atendimento, não valores desse enum.

### 11. Perfis e permissões

O seed declara Administrador, Gestor, Técnico, Solicitante e Auditor. O backend usa permissões RBAC por módulo/recurso/ação; administrador global (nível 1) tem tratamento especial em `authorize`. O alcance dos demais perfis depende das permissões cadastradas.

### 12. Notificações e comunicações

O frontend apresenta notificações de interface e há variáveis/configurações SMTP. Não foi identificada chamada ativa a `nodemailer.sendMail` no código analisado; envio de e-mails automáticos não deve ser considerado funcional sem validação adicional. Webhooks também não foram confirmados.

### 13. Consultas e relatórios

O dashboard consulta métricas de chamados e SLA. Há endpoints para métricas de SLA, histórico, comentários, eventos de SLA e logs. `database/schema.sql` define views para resumos de chamados, SLA, inventário e licenças; confira se cada view é consumida pela versão da aplicação em uso.

### 14. Situação atual do projeto

Aplicação disponível em ambiente local para operação e validação. O fluxo de autenticação, telas principais, criação de dados de validação, build do frontend e execução do schema/seed foram exercitados. Isso não equivale a teste de aceitação abrangente nem certificação para produção.

Pendências conhecidas: cobertura automatizada ausente, estratégia de versão inconsistente, funcionalidades planejadas no backlog de Sprint 6, política de segurança ainda sem canal/tempos de resposta definidos e limitações da integração externa.

## Parte C — Documentação técnica

### 15. Arquitetura geral

```text
Navegador
  └── React (Vite)
       └── API REST Express
            └── Sequelize
                 └── PostgreSQL
```

Frontend e backend são executados separadamente no desenvolvimento. O backend também fornece `/health`; implantação conjunta ou topologia de produção não está especificada.

### 16. Stack tecnológica

| Camada | Tecnologias verificadas |
|---|---|
| Frontend | React 18, React Router 6, Material UI 5, Axios, React Query 3, Zustand. |
| Backend | Node.js, Express 4, Sequelize 6, `pg`, JWT, bcryptjs, multer, Winston. |
| Banco | PostgreSQL; schema SQL, modelos Sequelize e scripts de migração/seed. |
| CI | GitHub Actions; Node.js 20 no workflow principal. |

### 17. Estrutura de diretórios e arquivos

```text
backend/
  src/config/       configuração de banco
  src/database/     migrate.js e seed.js
  src/middlewares/  autenticação, tenant, uploads e erros
  src/models/       modelos Sequelize
  src/modules/      auth, home, ocorrências, inventário, clientes, admin,
                    conhecimento e API externa
  src/routes/       composição das rotas
  src/server.js     inicialização Express
frontend/
  src/pages/        telas por domínio
  src/layouts/      layouts autenticado e público
  src/services/     cliente HTTP
  src/store/        estado de autenticação
database/schema.sql schema PostgreSQL e dados básicos
docs/               backlogs, encerramentos de sprint e screenshots
.github/workflows/  CI, segurança, versionamento e automações
```

### 18. Frontend

O roteador React contém login, dashboard, chamados, inventário, clientes e telas administrativas. O cliente HTTP usa `VITE_API_URL` quando configurada; em desenvolvimento, o padrão aponta para `http://<host>:3001/api/v1`. O roteador não apresenta página para o módulo de conhecimento.

### 19. Backend

Express organiza rotas por módulo e usa Sequelize para PostgreSQL. Há middlewares para autenticação JWT, tenant, upload, CORS, Helmet, rate limiting, tratamento de erros e logs. `sequelize.sync()` só roda em desenvolvimento quando `DB_SYNC=true`; não é uma estratégia de migração de produção.

### 20. Rotas e endpoints

Prefixo canônico: `/api/v1`; o servidor também monta as rotas em `/api` por compatibilidade.

| Grupo | Categorias observadas |
|---|---|
| Saúde | `GET /health` |
| Autenticação | `POST /api/v1/auth/login`, `/refresh`, `/logout`; `GET /me` |
| Home | `/api/v1/home/dashboard`, `/meus-chamados` |
| Chamados | `/api/v1/ocorrencias`, `/:id`, `/:id/atribuir`, `/:id/pausar`, `/:id/retomar`, `/:id/resolver`, `/:id/fechar`, `/:id/sla-eventos` |
| Inventário | `/api/v1/inventario`, `/software`, `/licencas` e configurações associadas |
| Clientes | `/api/v1/clientes` e rotas de unidades, departamentos e centros de custo |
| Administração | `/api/v1/admin/usuarios`, `/areas`, `/grupos-tecnicos`, `/logs`, `/configuracoes`, `/entidades` |
| Conhecimento | `/api/v1/conhecimento/categorias` e `/artigos` |
| API externa | `/api/v1/external/chamados` e `/ativos`, com `X-API-Token`, escopos e entidade configurados |

Esta lista é representativa, não um contrato OpenAPI. Não há especificação OpenAPI/Swagger encontrada no repositório.

### 21. Banco de dados

PostgreSQL é acessado pelo Sequelize. O schema de referência é [`database/schema.sql`](./database/schema.sql); os modelos estão em `backend/src/models/`. Domínios incluem usuários/permissões, entidades, chamados/SLA, clientes/estrutura organizacional, ativos, software/licenças, auditoria e conhecimento.

`backend/src/database/migrate.js` aplica ajustes específicos de `entidade_id` e chaves estrangeiras; não substitui a criação completa do schema. A sequência documentada (schema, migrate, seed) foi validada em banco descartável. Não há política de backup/restauração definida.

### 22. Segurança

Implementações identificadas: Helmet, CORS, limites de requisição, validação de entrada em rotas selecionadas, JWT, bcryptjs e separação de segredos por ambiente. `backend/.env` não deve ser versionado.

**API externa:** autentica com `EXTERNAL_API_TOKEN`, independente dos JWTs de login, e exige `EXTERNAL_API_ENTIDADE_ID` e escopos explícitos. A configuração incompleta desabilita as rotas com resposta `503`. Chamados/ativos e solicitantes/clientes são limitados à entidade configurada; criação de chamado usa allowlist de campos e começa no status aberto.

**Limitações:** há um token estático compartilhado por instância/ambiente, sem cadastro ou revogação individual por cliente; para revogar, rotacione o segredo no ambiente. Gere um valor aleatório com pelo menos 32 caracteres e conceda somente os escopos necessários. Revise autorização e isolamento antes de expor uma integração.

### 23. Autenticação e autorização

Login gera access JWT e refresh token em cookie `httpOnly`; rotas privadas recebem `Authorization: Bearer <token>`. Chamados limitam leitura por solicitante/técnico atribuído/gestão/permissão e restringem atualizações a campos editáveis; ações de fluxo exigem papel/permissão de gestão ou técnico atribuído. Escrita/moderação da base de conhecimento exige permissões RBAC. A API externa usa credencial separada com escopo e tenant.

### 24. Variáveis de ambiente

Referência completa: [`backend/.env.example`](./backend/.env.example). Grupos principais:

- Banco: `DATABASE_URL` ou `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, SSL e pool.
- Aplicação: `NODE_ENV`, `PORT`, `API_VERSION`, `FRONTEND_URL`, `TRUST_PROXY`, `ENFORCE_HTTPS`.
- Admin inicial: `DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD`, `DEFAULT_ADMIN_NOME`.
- Tokens: `JWT_SECRET`, `JWT_REFRESH_SECRET` e tempos de expiração.
- API externa (opcional): `EXTERNAL_API_TOKEN`, `EXTERNAL_API_ENTIDADE_ID`, `EXTERNAL_API_SCOPES`.
- SMTP, timezone, multiempresa, soft delete, uploads, rate limit e logs.

O arquivo de configuração deixa senhas e credenciais de API vazias. Para habilitar a API externa, configure token aleatório (mínimo 32 caracteres), UUID da entidade e uma lista separada por vírgulas com escopos suportados: `chamados:read`, `chamados:create` e `ativos:read`. Não reutilize JWTs nem compartilhe um token entre entidades.

### 25. Dependências e ferramentas

Cada aplicação possui `package.json` e lockfile próprios. Scripts incluem backend `dev`, `start`, `migrate`, `seed`, `test`; frontend `start`, `build`, `test`. O root package fornece atalhos de CI. CI não encontra script `lint` nos manifests atuais.

### 26. Integrações

- **PostgreSQL:** dependência obrigatória.
- **SMTP:** parâmetros estão configuráveis, mas envio de mensagem não foi localizado.
- **API externa:** endpoints com token estático independente em `X-API-Token`, tenant único e escopos limitados; não há gerenciamento de credenciais por cliente.
- **Cloud/Neon:** `DATABASE_URL` e workflow específico existem; credenciais e configuração de ambiente são externas ao repositório.
- **IA, webhooks e Active Directory:** não identificados como funcionalidades implementadas.

### 27. Logs e monitoramento

Winston grava logs conforme `LOG_LEVEL` e `LOG_FILE`; há log de requisições, endpoint administrativo de logs e health check `GET /health`. Métricas externas, tracing distribuído, alertas operacionais, retenção e monitoramento de produção não estão documentados.

### 28. Testes e qualidade

O backend agora tem testes Jest direcionados para autenticação da API externa, isolamento por tenant, autorização de chamados, allowlist de atualização, permissões da base de conhecimento e TLS PostgreSQL. O frontend ainda não tem testes `*.test.*`/`*.spec.*` identificados. A CI executa com `--passWithNoTests`, então uma execução verde do frontend pode significar ausência de testes; o workflow também faz build do frontend.

Comandos:

```powershell
npm --prefix backend test -- --passWithNoTests
npm --prefix frontend test -- --watchAll=false --passWithNoTests
npm --prefix frontend run build
```

### 29. Engenharia e decisões técnicas

- Backend modular em Express; frontend React separado.
- API versão `v1`, com alias `/api`.
- `DB_SYNC` opt-in para evitar alteração automática de schema.
- SQL do schema, script de migração e seed têm finalidades diferentes.
- Os documentos históricos afirmam capacidades que podem não corresponder ao código atual; prevalecem os arquivos de implementação e a ressalva no [inventário documental](./docs/inventory/STATUS-DOCUMENTACAO.md).
- Divergência de versão: `CHANGELOG.md` vai até `1.6.1`, enquanto os manifests do root/backend/frontend declaram `1.0.0`. Versão oficial a reconciliar.

## Parte D — Instalação, operação e manutenção

### 30. Pré-requisitos

- Node.js 20 LTS recomendado (versão usada na CI); compatibilidade oficial com outras versões não está declarada nos manifests.
- PostgreSQL 14+ conforme o schema e a documentação existente.
- npm e Git.
- No Windows, use PowerShell e um serviço PostgreSQL ativo.

### 31. Instalação

Clone e instale as dependências:

```powershell
git clone https://github.com/leandroandradeti/chamados-ti.git
Set-Location chamados-ti
npm ci --prefix backend
npm install --prefix frontend
```

Crie o banco e aplique o schema:

```powershell
createdb -U postgres chamados_ti
psql -U postgres -d chamados_ti -v ON_ERROR_STOP=1 -f database/schema.sql
```

O usuário/serviço PostgreSQL precisa ter permissão para criar a extensão `uuid-ossp` usada pelo schema.

### 32. Configuração inicial

```powershell
Copy-Item backend\.env.example backend\.env
```

Edite `backend\.env`: configure acesso ao banco, `DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD`, `JWT_SECRET` e `JWT_REFRESH_SECRET`. Para produção, use segredos aleatórios com pelo menos 32 caracteres para JWT e senha de administrador com pelo menos 12 caracteres.

Em seguida:

```powershell
npm --prefix backend run migrate
npm --prefix backend run seed
```

### 33. Primeiro acesso

Inicie a aplicação conforme a seção 34 e acesse <http://localhost:3000/login>. Use o e-mail e a senha configurados em `DEFAULT_ADMIN_EMAIL` e `DEFAULT_ADMIN_PASSWORD`. O seed não define senha padrão; sem essas variáveis válidas, o admin não será criado.

### 34. Execução e utilização

Em terminais separados:

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend start
```

Frontend: <http://localhost:3000>. API: <http://localhost:3001/api/v1>. Health check: <http://localhost:3001/health>.

### 35. Comandos operacionais

| Comando | Finalidade |
|---|---|
| `npm --prefix backend run dev` | Backend de desenvolvimento com nodemon. |
| `npm --prefix backend start` | Backend sem nodemon. |
| `npm --prefix backend run migrate` | Ajustes essenciais de tenant no schema existente. |
| `npm --prefix backend run seed` | Dados iniciais e admin configurado. |
| `npm --prefix backend test -- --passWithNoTests` | Jest; atualmente não há testes encontrados. |
| `npm --prefix frontend start` | Frontend React em desenvolvimento. |
| `npm --prefix frontend run build` | Build de produção do frontend. |
| `npm --prefix frontend test -- --watchAll=false --passWithNoTests` | Testes React; atualmente sem testes encontrados. |
| `start.bat` | Inicializador/diagnóstico para Windows; inspecione e configure o `.env` antes de usar. |

### 36. Guia de utilização

1. Autentique-se com a conta inicial.
2. Confira tipos, status, prioridades e áreas antes de registrar chamados.
3. Abra e acompanhe solicitações na área **Chamados**.
4. Cadastre ativos e mantenha responsável/localização atualizados no **Inventário**.
5. Cadastre organizações em **Clientes** e gerencie áreas/grupos em **Administração**.
6. Consulte **Logs do Sistema** para eventos registrados.

Os dados iniciais de desenvolvimento devem ser revisados antes do uso operacional e podem ser substituídos conforme as informações reais da organização.

### 37. Infraestrutura e implantação

O repositório contém Dockerfile do backend, workflows do GitHub Actions, configuração Vercel e um workflow relacionado a branches PostgreSQL/Neon. Não há guia de deploy validado, infraestrutura completa, política de secrets, rollback ou configuração de produção suficiente para declarar uma implantação pronta.

### 38. Manutenção e sustentação

- Mantenha dependências e lockfiles atualizados e revise alertas do `npm audit`.
- Faça backup e teste restauração do PostgreSQL antes de mudanças de dados.
- Não use `sequelize.sync({ alter: true })` como substituto de migrações em produção.
- Preserve `.env`, uploads e dados do banco fora do controle de versão.
- Revise logs e permissões de acesso periodicamente.

Frequência, retenção e responsáveis não estão definidos.

### 39. Troubleshooting

| Sintoma | Verificação |
|---|---|
| Backend não conecta | Confirme serviço PostgreSQL, host/porta, DB e credenciais no `backend/.env`. |
| Login não funciona | Confirme `DEFAULT_ADMIN_EMAIL`/`DEFAULT_ADMIN_PASSWORD`, rode `seed` e use o e-mail configurado. |
| `relation does not exist` | Crie o banco e aplique `database/schema.sql` antes de `migrate`/`seed`. |
| Porta 3000/3001 ocupada | Identifique o processo que está usando a porta; evite encerrar processos sem confirmar o PID. |
| Frontend não alcança API | Confirme backend em 3001 e veja `VITE_API_URL`; no desenvolvimento o padrão é `/api/v1` no host local. |
| Sync falha com índice/tabela duplicada | Deixe `DB_SYNC` desligado e aplique schema/migrações de forma controlada. |
| Login bloqueado ou 401 | Verifique JWT, estado do usuário, expiração e relógio do sistema. |

### 40. FAQ

**Existe usuário/senha padrão?** Não. Configure `DEFAULT_ADMIN_EMAIL` e `DEFAULT_ADMIN_PASSWORD` antes de executar o seed.

**Posso pular `schema.sql` e rodar migrate?** Não; o script de migração só trata ajustes específicos do tenant.

**O backend tem testes?** Há script Jest, mas não foram encontrados testes no repositório; CI permite execução sem testes.

**A base de conhecimento aparece na interface?** As rotas existem no backend; uma página correspondente não foi identificada no roteador do frontend.

**Posso publicar em produção agora?** Este README não certifica prontidão. Faça revisão de segurança, integrações, isolamento multi-tenant, testes, backups e implantação antes.

## Parte E — Governança e referências

### 41. Pendências e melhorias futuras

- Resolver divergência `1.6.1` (changelog) versus `1.0.0` (manifests).
- Criar testes unitários, integração e fluxos críticos de ponta a ponta.
- Rever controles e isolamento da API externa antes de expô-la.
- Definir política de release, suporte, backup/restore, monitoramento e resposta a vulnerabilidades.
- Completar atribuição/revogação de licenças e escopo tenant do catálogo de software (pendências registradas na Sprint 6).
- Decidir se a base de conhecimento terá frontend.
- Consolidar referências de documentação atualmente ausentes, como especificação de API e diagrama ER.

### 42. Roadmap e evolução

Os arquivos `docs/BACKLOG-SPRINT-01.md` a `docs/BACKLOG-SPRINT-06.md` e os encerramentos das Sprints 1–3 são registros históricos, não um roadmap com prazos comprometidos. Sprint 6 registra itens pendentes; consulte o [inventário documental](./docs/inventory/STATUS-DOCUMENTACAO.md) para conflitos e situação dos documentos.

### 43. Versionamento

Há workflow de release por tag, validações de commitlint e política de branches/PR referenciada em documentos históricos. Não foi encontrada declaração de política de suporte. Antes de publicar uma release, alinhe tags, changelog e versões nos manifests.

### 44. Changelog

O histórico de alterações está em [`CHANGELOG.md`](./CHANGELOG.md). A versão mais recente registrada no arquivo é `1.6.1`; os manifests ainda indicam `1.0.0`.

### 45. Contribuição

1. Abra uma issue para descrever o problema ou proposta.
2. Crie uma branch com alteração pequena e focada.
3. Atualize documentação e testes relacionados.
4. Execute build/testes e registre os resultados reais no pull request.
5. Não inclua `.env`, credenciais ou dados pessoais.

Consulte o [modelo operacional de pull request](./.github/pull_request_template.md).

### 46. Licença

Os manifests declaram licença **ISC**. Um arquivo `LICENSE` independente não foi identificado; confirme os requisitos legais antes de redistribuir.

### 47. Responsáveis e contatos

Equipe responsável, e-mail de suporte e SLA de resposta não estão documentados. Para questões do código, use [GitHub Issues](https://github.com/leandroandradeti/chamados-ti/issues). Vulnerabilidades devem ser reportadas de forma privada; veja [`SECURITY.md`](./SECURITY.md).

### 48. Documentação complementar e referências

- [Guia rápido](./docs/guides/QUICKSTART.md) — preparação local resumida.
- [Security Policy](./SECURITY.md) — limites e canal de reporte.
- [Schema PostgreSQL](./database/schema.sql) — tabelas, views e dados de referência.
- [Changelog](./CHANGELOG.md) — histórico de alterações.
- [Inventário e status documental](./docs/inventory/STATUS-DOCUMENTACAO.md) — documentos, lacunas e validações.
- [Auditoria de histórico Git e dados sensíveis](./docs/cybersecurity/AUDITORIA-HISTORICO-GIT-E-DADOS-SENSIVEIS.md) — escopo local, achados e pendências.
- [Backlogs das Sprints 1–6](./docs/) — planejamento histórico; leia as ressalvas no inventário.
- [Encerramentos das Sprints 1–3](./docs/) — registros históricos.
- [CI](./.github/workflows/ci.yml) — comandos automatizados.
