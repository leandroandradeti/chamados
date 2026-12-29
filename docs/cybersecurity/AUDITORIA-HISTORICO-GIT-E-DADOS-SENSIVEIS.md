# Auditoria do histórico Git e dados sensíveis

**Data:** 2026-12-26  
**Repositório analisado:** `leandroandradeti/chamados-ti` (o repositório aberto não é identificado como Sistema RH).  
**Status:** auditoria local executada; correções locais de configuração e aplicação foram implementadas e testadas. O plano para reescrita do histórico está documentado, mas a operação não foi executada.

## A. Resumo executivo

O escopo cobriu os arquivos versionados na árvore atual, o histórico acessível por referências e reflogs locais e blobs sem referência encontrados pelo Git. Foram analisados 74 commits, 419 blobs únicos alcançáveis, 27 referências locais de branches remotas, uma branch local, uma tag e 73 blobs sem referência no último `git fsck --no-reflogs`. A janela de commits disponível vai de 2026-02-13 a 2026-05-13.

**Resultado:**

- Não foram encontrados arquivos de folha de pagamento ou planilhas de funcionários/candidatos; nenhum CPF válido ou chave privada foi confirmado. Há um endereço de provedor público em um antigo campo `SMTP_USER` que pode ser pessoal; o titular não pôde ser confirmado.
- As buscas por tokens conhecidos de provedores e outros padrões de alta confiança não confirmaram uma credencial ativa. Foram encontrados, porém, valores com aparência de credenciais em exemplos/configurações históricos e instruções antigas de login. A validade desses valores não foi testada.
- Sete blobs sem referência contêm endereços de e-mail não reservados para configuração local; dois parecem endereços de provedor público em campos de configuração e podem ser pessoais. Cinco outros têm formato genérico/de função. Os objetos não têm caminho recuperável por refs; não há evidência suficiente para identificar titulares ou contexto original.
- A revisão estática identificou quatro problemas de autorização/TLS: um de severidade alta e três médios. Foram aplicadas correções locais aos quatro e testes focados passaram.
- Valores não vazios de credenciais foram removidos dos modelos de ambiente no working tree; o `.gitignore` foi reforçado. Essas mudanças ainda não foram commitadas. Os commits antigos continuam contendo as versões anteriores.
- Não houve rotação de credenciais, reescrita de histórico, limpeza de objetos Git, push forçado, exclusão de branches/tags ou teste de acesso a qualquer segredo.

## B. Inventário de arquivos e dados

### Arquivos examinados

Na árvore versionada atual e em todos os caminhos encontrados no histórico:

- Não foram encontrados arquivos `.xlsx`, `.xls`, `.xlsm`, `.ods`, `.csv`, `.tsv`, `.doc`, `.docx`, `.pdf`, `.zip`, `.bak`, `.dump`, `.sqlite`, `.db`, `.pem`, `.key`, `.p12` ou `.pfx`.
- Os arquivos `.json`/`.sql` encontrados são manifests/lockfiles do projeto, configuração Vercel e [`database/schema.sql`](../../database/schema.sql); não foram identificados como dumps de produção.
- Os documentos removidos ao longo do histórico incluem guias de instalação/API, diagramas e documentos de governança/segurança. Seus conteúdos textuais foram incluídos na busca histórica; não foram encontrados dados de folha ou cadastros reais.
- A imagem operacional em [`docs/screenshots/dashboard-operacional.png`](../screenshots/dashboard-operacional.png) foi inspecionada visualmente: mostra títulos e estados de chamados em dados de ambiente de validação, sem nome completo, e-mail, telefone ou identificador pessoal visível.

### Resultado dos indicadores de dados pessoais

| Indicador | Resultado | Observação |
|---|---|---|
| CPF válido | Nenhum confirmado em 419 blobs alcançáveis ou nos blobs sem referência. | Busca local com validação dos dígitos verificadores. |
| E-mail de provedor público | A configuração atual usa valores neutros; um guia histórico contém outro endereço em `SMTP_USER` cujo formato não é claramente reservado para configuração local. | **Possível dado pessoal, não confirmado.** Titular/validade não foram verificados; valor não reproduzido. |
| E-mail em blob sem referência | Sete ocorrências em sete blobs: dois parecem endereços de provedor público em contexto de configuração e cinco têm formato genérico/de função. | Sem caminho original; os dois primeiros são possível dado pessoal, não confirmado. Triagem pelo responsável pendente. |
| Dados financeiros, salário, candidatos ou dependentes | Nenhum arquivo de dados correspondente encontrado. | A busca textual não prova ausência em cópias externas ou dados codificados. |
| Dados sensíveis LGPD | Nenhum registro pessoal sensível confirmado. | Não se conclui ocorrência ou ausência de incidente legal a partir desta inspeção local. |

Não foram reproduzidos valores de e-mails, credenciais, tokens ou dados pessoais neste relatório.

## C. Histórico Git e exposições históricas

### Referências e limites

- Branch local: `main`, no commit `d6faed6f203b`; `origin/main` aponta para o mesmo commit neste clone.
- Tag: `v1.0.0`, no commit `d4a956948f04`.
- Há 27 refs locais `origin/*` de Dependabot/Vercel, obtidas no último estado local do clone. Não foi feito `fetch`; não se afirma que correspondam ao estado remoto atual.
- `git fsck --full --no-reflogs --unreachable` encontrou 73 blobs sem referência no exame final. Não havia caminho/commit associado recuperável para eles. Sete contêm e-mails não reservados para configuração local; dois têm formato de endereço pessoal em contexto de configuração, cinco são genéricos/de função. Os demais não produziram indicador de credencial de alta confiança.
- Proteções de branches, forks, caches, clones de colaboradores e estado atual do remoto não puderam ser verificados localmente.

### Conteúdo de credencial encontrado no histórico

| Arquivo/objeto | Commit(s) de referência | Branch/tag acessível | Tipo e classificação | Situação |
|---|---|---|---|---|
| `README.md` | `d4a956948f04` (`v1.0.0`), `d6faed6f203b` (`main`/`origin/main`) | `main`, `origin/main`, `v1.0.0` e refs remotas com ancestral comum | Strings JWT com aparência de segredo em exemplo. **Médio**, validade desconhecida; não há evidência de que sejam segredos ativos. | README atual foi reescrito antes desta auditoria; o histórico permanece acessível. |
| `QUICKSTART.md` (caminho histórico; cópia atual em `docs/guides/QUICKSTART.md`) | Commits intermediários, incluindo `05e239712376` e `d6faed6f203b` | `main`, `origin/main`, `v1.0.0` e refs remotas com ancestral comum | Configuração de acesso inicial documentada em versão anterior. **Baixo a médio**, não há evidência de conta ativa, mas pode induzir reutilização insegura. | Guia atual foi corrigido e organizado em `docs/guides/`; o histórico permanece acessível. |
| `docs/INSTALLATION.md` (removido da árvore atual) | `2f53229bcf1a`, `530895a3fa11` | `main`, `origin/main`, `v1.0.0` e refs remotas que preservam os commits | Valores históricos de JWT e configuração, além de um endereço de provedor público em `SMTP_USER`, potencialmente pessoal. **Médio**, validade/titular desconhecidos. | Arquivo não está na árvore atual, mas continua em commits antigos. O endereço não foi reproduzido. |
| `backend/.env.production.example` e `backend/.env.staging.example` | `c5db19d851c4` | `main`, `origin/main`, `v1.0.0` e refs remotas que preservam os commits | Campos de URL de banco, senha e JWT com valores não vazios e aparência de credencial. **Médio**, não confirmado como real/ativo. | Campos esvaziados no working tree; histórico não foi reescrito. |
| `backend/.env.example` | `c004219190d5`, `d6faed6f203b` | `main`, `origin/main`, `v1.0.0` e refs remotas com ancestral comum | Senha de banco fraca usada em configuração de ambiente anterior. **Baixo** como valor de configuração, mas inadequada como default copiável. | Campo esvaziado no working tree; histórico permanece. |
| Blobs sem referência | Sem commit/ref recuperável; sete objetos contêm endereços não reservados para configuração local | Objetos presentes no banco local do Git, não alcançáveis pelas refs examinadas | Dois endereços podem ser dados pessoais em configuração; cinco têm formato genérico/de função. **Médio pendente de triagem** para os dois primeiros; **baixo** para os demais. | Não foi executado `git gc`/prune; não há autorização para descartar objetos. |

Os hashes acima identificam commits de alteração observados, não afirmam que um valor tenha sido usado em produção. A validade/rotação não foi testada e não se tentou autenticação com esses valores.

## D. Credenciais e segredos

### Categorias examinadas

Foram procurados: chaves privadas, tokens conhecidos de provedores, JWTs, atribuições de `PASSWORD`/`SECRET`/`TOKEN`/`API_KEY`, URLs de conexão com credenciais e padrões comuns em código, testes, modelos operacionais e documentação. Também foram lidos todos os blobs de commits alcançáveis e os blobs sem referência disponíveis.

**Confirmado:** campos de exemplo e logins padrão documentados em versões históricas; valores atuais de modelos de ambiente foram neutralizados no working tree. Um endereço no antigo guia de instalação pode identificar uma pessoa, mas isso não foi confirmado.  
**Não confirmado:** qualquer chave/token ativo, credencial de cliente, conta de produção, chave privada ou uso real dos valores históricos.

O arquivo local [`backend/.env`](../../backend/.env) existe e o Git o considera ignorado. Seus valores não são distribuídos neste relatório; mantenha-o fora de commits e não reutilize credenciais de desenvolvimento em ambientes compartilhados.

### Rotação e revogação

Nenhuma rotação foi executada: não foi possível associar com confiança os valores históricos a um serviço/conta nem validar seu estado, e não houve autorização/acesso ao provedor. Se algum valor antigo foi copiado para ambiente real, trate-o como potencialmente exposto: identifique o serviço, faça rotação/revogação pelo responsável e revise logs de uso. A limpeza do Git, por si só, não substitui rotação.

## E. Correções executadas

- Em [`backend/.env.example`](../../backend/.env.example), o campo de senha do banco foi deixado vazio.
- Em [`backend/.env.production.example`](../../backend/.env.production.example) e [`backend/.env.staging.example`](../../backend/.env.staging.example), os campos `DATABASE_URL`, `DB_PASSWORD` e `JWT_SECRET` foram deixados vazios. Configure-os pelo gerenciador de segredos do ambiente.
- Em [`.gitignore`](../../.gitignore), foram adicionadas regras para variantes locais `.env.*` com exceções para exemplos versionáveis, certificados PKCS#12/PFX e backups/dumps locais (`.bak`, `.dump`, `.sql.gz`, `.sqlite`, `.db`).
- Não foram adicionadas regras globais para `.csv`, `.sql` ou todos os documentos: esses formatos podem conter fixtures sintéticas/schema legítimos. Dados pessoais reais e exports devem permanecer fora do repositório; fixtures só devem ser incluídas após anonimização e revisão.
- Nenhum arquivo atual com registros pessoais foi removido; não havia arquivo desse tipo identificado.

**Não executado:** reescrita do histórico, force-push, exclusão de refs, limpeza dos blobs sem referência ou rotação/revogação de segredos. As correções de autorização/TLS estão implementadas no working tree e cobertas pelos testes citados abaixo. Reescrita remota/descarte de objetos exige confirmação operacional explícita e coordenação.

## F. Validação e achados de segurança

### Revisão estática da aplicação

| # | Severidade | Arquivo | Linhas originais | Vulnerabilidade e situação atual | Confiança |
|---|---|---|---|---|---|
| 1 | 🟠 HIGH | [`api.routes.js`](../../backend/src/modules/api/api.routes.js), [`api-auth.js`](../../backend/src/modules/api/api-auth.js) | 7–30, 69–78; 111–118; 37 | **Corrigido localmente:** JWT de usuário não autentica a API externa; credencial estática separada, escopos permitidos, entidade obrigatória, filtros tenant e allowlist de criação. Sem gerenciamento/revogação individual por cliente. | 9/10 |
| 2 | 🟡 MEDIUM | [`ocorrencias.routes.js`](../../backend/src/modules/ocorrencias/ocorrencias.routes.js), [`ticket-access.js`](../../backend/src/modules/ocorrencias/ticket-access.js), [`chamados.controller.js`](../../backend/src/modules/ocorrencias/chamados.controller.js), [`anexos.controller.js`](../../backend/src/modules/ocorrencias/anexos.controller.js) | 11–24; 546–565 | **Corrigido localmente:** leitura/ações verificam solicitante, técnico atribuído, gestão ou permissão; mutações aceitam apenas campos editáveis e impedem atualização de tenant/status. Leitores comuns não veem comentários internos nem histórico não visível ao solicitante. | 8/10 |
| 3 | 🟡 MEDIUM | [`conhecimento.routes.js`](../../backend/src/modules/conhecimento/conhecimento.routes.js), [`conhecimento.controller.js`](../../backend/src/modules/conhecimento/conhecimento.controller.js) | 8–10, 16–18, 25–26; 362–432, 522–552 | **Corrigido localmente:** operações de criação/edição/remoção e moderação exigem permissões RBAC; leitores sem permissão não acessam artigos em rascunho/arquivados. | 9/10 |
| 4 | 🟡 MEDIUM | [`database.js`](../../backend/src/config/database.js), [`backend/.env.production.example`](../../backend/.env.production.example), [`backend/.env.staging.example`](../../backend/.env.staging.example) | 13–17; 21; 21 | **Corrigido localmente:** produção/staging exigem TLS e validação de certificado mesmo que flags do ambiente tentem desativá-los; os modelos de ambiente ativam validação. | 8/10 |

**Limites:** revisão estática; não houve teste de deployment, rede ou exploração. A credencial externa é estática e sua revogação exige rotação. A configuração requer um UUID de entidade válido e escopos explícitos em cada ambiente. Consulte as recomendações abaixo.

### Comandos e resultados

- `git rev-list --all --reflog --count`: **74 commits**.
- `git fsck --full --no-reflogs --unreachable`: **73 blobs sem referência** no exame final; conteúdo textual foi varrido sem imprimir valores.
- Varredura local de padrões: **nenhum CPF válido, chave privada ou token conhecido de provedor confirmado**; os falsos positivos de identificadores de código foram descartados por revisão contextual.
- `git check-ignore`: confirmou que `backend/.env` e variantes locais são ignoradas, exemplos `.env.example` continuam permitidos e extensões de backup/dump/certificado adicionadas são ignoradas.
- `git diff --check`: **passou**.
- `npm --prefix backend test -- --runInBand`: **passou**, 7 suites e 25 testes, incluindo API externa, autorização de chamados e anexos, visibilidade de comentários/histórico, permissões/rascunhos de conhecimento e TLS.
- Não foi executado build frontend nesta etapa. Não foi encontrado `gitleaks` nem `trufflehog` instalado; a varredura histórica foi heurística/local, não uma garantia de ausência.

## G. Recomendações, LGPD e pendências

1. Antes de habilitar a API externa em deployment, gerar token aleatório próprio, configurá-lo fora do repositório, verificar a entidade e conceder somente escopos necessários. Token é estático por instância; sua revogação exige rotação.
2. Executar testes de integração em ambiente isolado para confirmar autorização/tenant de chamados e base de conhecimento com papéis reais do sistema.
3. Configurar a CA confiável do PostgreSQL em produção/staging; não desabilitar validação de certificado.
4. Se exemplos históricos foram usados em deployment, rotacionar as credenciais correspondentes antes de qualquer tentativa de remover histórico.
5. Executar o plano de reescrita somente em clone/mirror restrito, após avisar colaboradores, inventariar proteções e obter confirmação de force-push para as refs remotas e tag `v1.0.0`. O working tree limpo não remove commits antigos; clones, forks e caches podem continuar contendo cópias.
6. Triar os dois endereços de formato pessoal em contexto de configuração nos blobs sem caminho conhecido; avaliar separadamente os cinco endereços genéricos/de função. Não apagar/prunar os objetos até decidir se são necessários e obter autorização.
7. Adotar secret scanning local/CI com regras revisadas e tratamento privado de alertas. Antes de adicionar uma integração externa, avaliar o fluxo de dados e falsos positivos; nenhum scanner de terceiros foi instalado ou acionado nesta auditoria.
8. Estabelecer política explícita: nada de dados de produção em fixtures; dados de teste devem ser sintéticos/anonimizados; registrar revisão e retenção de dados.
9. Se a triagem confirmar dados reais de funcionários/clientes/candidatos, encaminhar os fatos ao responsável de segurança/encarregado LGPD para avaliação formal. Este relatório não determina por si só ocorrência de violação legal.

### Plano autorizado para reescrita histórica (não executado)

O usuário autorizou preparar o plano. Isso **não** autoriza executar reescrita nem force-push.

1. Confirmar com o responsável que as alterações locais desta auditoria foram revisadas/commitadas em uma branch de trabalho e que nenhuma alteração alheia será perdida.
2. Coordenar janela de manutenção; identificar colaboradores, forks, protections, automações e estado atual remoto (fetch explícito, sem atualizar refs da branch de trabalho).
3. Criar mirror/backup restrito e protegido, sem colocar cópias com dados sensíveis no workspace ou em artefatos públicos. Registrar refs e tags preservadas.
4. Em clone de trabalho descartável, localizar as ocorrências exatas em conteúdo histórico usando scanner local. Gerar lista de substituição protegida fora do repositório; não registrar valores em issue, log ou relatório.
5. Usar `git-filter-repo` sobre todas as refs incluídas no escopo: substituir os exemplos de credencial e o endereço potencialmente pessoal; remover `docs/INSTALLATION.md` de toda a história se a revisão confirmar que não precisa ser preservado. Não remover arquivos/código sem avaliar impacto.
6. Examinar commits reescritos, árvores da tag, branches e todos os caminhos afetados; executar nova varredura de segredos/dados pessoais, testes/backend build conforme aplicável, e `git fsck`. Verificar que o sistema mantém seu funcionamento.
7. Solicitar aprovação explícita final do responsável para atualizar cada branch/tag remota. Só então agendar push coordenado e instruir colaboradores a descartar clones antigos e fazer clone novo; não mesclar histórico antigo.
8. Após confirmação de integridade e backup, avaliar limpeza local de objetos sem referência. Não executar prune em repositório compartilhado sem aprovação e retenção acordada.

Refs remotas listadas pelo clone local não foram atualizadas nem verificadas contra o serviço; a tag e eventuais branches publicadas precisam ser reconfirmadas antes de planejar a janela.

**Conclusão:** o working tree foi endurecido, quatro achados de aplicação foram corrigidos e os testes focados passaram. A meta de “repositório sem exposições históricas” **não está concluída**: exemplos e conteúdo potencialmente pessoal permanecem em commits referenciados e sete blobs sem caminho requerem triagem. O plano de reescrita foi preparado, mas não executado; o estado do remoto e cópias externas não foi verificado.
