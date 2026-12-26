# Guia rápido — Chamados TI

Instruções para iniciar uma instalação local de desenvolvimento. Para contexto funcional e limitações conhecidas, consulte o [README principal](../../README.md).

## Pré-requisitos

- Node.js 20 LTS recomendado (versão usada na CI).
- PostgreSQL 14+ e npm.
- No Windows, os comandos abaixo podem ser executados no PowerShell.

## Instalar dependências

```powershell
git clone https://github.com/leandroandradeti/chamados-ti.git
Set-Location chamados-ti
npm ci --prefix backend
npm install --prefix frontend
```

## Criar e configurar o banco

O usuário PostgreSQL precisa conseguir criar a extensão `uuid-ossp` usada pelo schema.

```powershell
createdb -U postgres chamados_ti
psql -U postgres -d chamados_ti -v ON_ERROR_STOP=1 -f database/schema.sql
Copy-Item backend\.env.example backend\.env
```

Edite `backend\.env` com as credenciais locais do PostgreSQL e configure:

- `DEFAULT_ADMIN_EMAIL`
- `DEFAULT_ADMIN_PASSWORD` (não existe senha padrão)
- `JWT_SECRET` e `JWT_REFRESH_SECRET` (segredos aleatórios fortes)

Não versione `backend\.env` nem use valores de exemplo em produção. Depois de salvar:

```powershell
npm --prefix backend run migrate
npm --prefix backend run seed
```

O seed cria os dados iniciais e a conta de administrador com o e-mail/senha configurados. Em produção, a senha deve ter ao menos 12 caracteres; use segredos JWT com ao menos 32 caracteres.

## Iniciar

Em terminais separados, a partir da raiz do repositório:

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend start
```

- Aplicação: <http://localhost:3000/login>
- API: <http://localhost:3001/api/v1>
- Health check: <http://localhost:3001/health>

O frontend usa o host local e a porta 3001 por padrão. Para outra API, configure `REACT_APP_API_URL` antes de iniciar o frontend.

## Verificações

```powershell
npm --prefix backend test -- --passWithNoTests
npm --prefix frontend test -- --watchAll=false --passWithNoTests
npm --prefix frontend run build
```

O backend inclui testes direcionados para controles de autorização e TLS. O frontend ainda pode passar sem testes encontrados por causa de `--passWithNoTests`; sucesso dos comandos não comprova cobertura abrangente. Consulte o [inventário documental](../inventory/STATUS-DOCUMENTACAO.md) e o [README](../../README.md) para limitações, scripts e troubleshooting.
