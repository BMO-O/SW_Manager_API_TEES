# 🌌  Star Wars Characters API — Projeto Final

![Node.js](https://img.shields.io/badge/Node.js-v22-green?logo=nodedotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-v5.0-blue?logo=typescript)
![Express](https://img.shields.io/badge/Express-v5.0-lightgrey?logo=express)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Clean Architecture](https://img.shields.io/badge/Architecture-Clean--Arch-orange)
![Swagger](https://img.shields.io/badge/Documentation-Swagger-brightgreen?logo=swagger)

API RESTful para gerenciamento de personagens e caçadores de recompensas do universo Star Wars, desenvolvida na disciplina de **Tópicos Especiais em Engenharia de Software (TEES)**.

Este repositório contempla as quatro entregas do projeto, desde a estrutura inicial com **Clean Architecture** e repositórios em memória (*In-Memory*) até a persistência em banco de dados, integração com a SWAPI, autenticação, testes automatizados e configuração de CI/CD.

O domínio original de Pokémon foi adaptado para Star Wars. Os treinadores foram substituídos por caçadores de recompensas, que podem capturar e entregar personagens.

---

## 🏛️ Arquitetura do Projeto

O projeto segue os princípios da **Clean Architecture (Arquitetura Limpa)**, separando as regras de negócio das implementações de banco de dados, do framework HTTP e dos serviços externos. A estrutura abaixo contempla as quatro entregas do projeto:

```text
SW_Manager_API_TEES/
├── .github/
│   └── workflows/
│       └── ci.yml                   # Pipeline de CI
├── docs/
│   └── Exercicios/                  # Evidências dos exercícios
├── prisma/
│   ├── migrations/                  # Histórico de alterações no banco
│   └── schema.prisma               # Modelos de persistência
├── scripts/                        # Swagger, cobertura e apoio aos testes
├── src/
│   ├── @types/
│   │   └── express/                # Extensões de tipos do Express
│   ├── application/                # Casos de uso e DTOs
│   │   ├── dtos/
│   │   └── use-cases/
│   ├── domain/                     # Entidades, erros e contratos
│   │   ├── entities/
│   │   ├── errors/
│   │   ├── gateways/
│   │   ├── providers/
│   │   └── repositories/
│   ├── infrastructure/             # Implementações e integrações
│   │   ├── database/
│   │   │   ├── in-memory/          # Repositório em memória
│   │   │   ├── postgres/           # Implementação SQL direta
│   │   │   └── prisma/             # Persistência utilizada pela API
│   │   │       └── repositories/
│   │   ├── gateways/               # SWAPI e gateway em memória
│   │   ├── http/
│   │   │   ├── controllers/
│   │   │   ├── middlewares/        # Autenticação, RBAC e segurança
│   │   │   ├── providers/          # Hash de senhas
│   │   │   ├── routes/
│   │   │   └── schemas/            # Validação com Zod
│   │   └── observability/          # Logs estruturados com Pino
│   └── main/                       # Configuração e composição
│       ├── config/                 # Ambiente e Swagger
│       ├── factories/              # Injeção de dependências
│       ├── app.ts                  # Configuração do Express
│       ├── promote-admin.ts        # Promoção administrativa
│       └── server.ts               # Inicialização e Graceful Shutdown
├── tests/
│   ├── helpers/
│   ├── integration/                # Testes HTTP e PostgreSQL
│   ├── mocks/                      # Implementações para testes
│   ├── unit/                       # Testes dos casos de uso e gateways
│   └── setup-env.ts
├── Dockerfile                      # Build multi-stage
├── docker-compose.yml              # Ambiente de desenvolvimento
├── docker-compose.prod.yml         # Configuração de produção
├── docker-compose.test.yml         # Banco isolado para testes
├── prisma.config.ts
├── render.yaml                     # Infraestrutura e deploy no Render
└── README.md
```

### Responsabilidade das camadas

- **Domain:** contém as entidades `Character`, `BountyHunter` e `Capture`, os erros de domínio e os contratos de repositórios, gateways e provedores.
- **Application:** implementa os casos de uso do catálogo, autenticação, renovação de tokens, controle de permissões e gerenciamento de capturas, dependendo dos contratos definidos no domínio.
- **Infrastructure:** implementa os contratos de persistência e integração externa, além dos controllers, rotas, validação de entradas, middlewares de segurança e observabilidade.
- **Main:** realiza a composição das dependências através das factories, configura o Express e o Swagger e controla a inicialização e o encerramento da aplicação.

As requisições HTTP são recebidas pelas rotas, passam pelos middlewares aplicáveis e chegam aos controllers, que acionam os casos de uso. As implementações de persistência e integração externa são fornecidas por injeção de dependências. Na versão final, a persistência utiliza o Prisma com PostgreSQL, enquanto a integração com a SWAPI pode ser substituída pelo gateway em memória para execução offline.

Os testes, o Docker, o GitHub Actions e o Blueprint do Render complementam a estrutura de desenvolvimento e publicação, sem constituir novas camadas da Clean Architecture.

---

## 🛠️ Tecnologias Utilizadas

- Runtime: Node.js
- Linguagem: TypeScript
- Framework Web: Express
- Banco de dados: PostgreSQL
- ORM: Prisma
- Validação: Zod
- Cliente HTTP: Axios
- API externa: SWAPI
- Documentação: Swagger UI e OpenAPI 3.0
- Autenticação: JWT e bcryptjs
- Segurança: Helmet, CORS, Express Rate Limit, HPP e Express Mongo Sanitize
- Testes: Jest, Supertest e Nock
- Qualidade de código: ESLint e Prettier
- Logs: Pino, Pino HTTP e Pino Pretty
- Conteinerização: Docker e Docker Compose
- Integração contínua: GitHub Actions

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos

- Node.js 22.12 ou superior e npm instalados
- PostgreSQL disponível localmente ou executado pelo Docker
- Docker Desktop, caso queira iniciar os serviços com Docker Compose

### Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto a partir do `.env.example`:

```bash
cp .env.example .env
```

No PowerShell, utilize `Copy-Item .env.example .env` caso o arquivo ainda não exista.

Configure as credenciais do PostgreSQL, a `DATABASE_URL` e o `JWT_SECRET` de acordo com o seu ambiente. O segredo JWT deve conter pelo menos 32 caracteres. O `.env` não deve ser enviado ao repositório.

Com `USE_EXTERNAL_API=true`, a busca de personagens utiliza a SWAPI. Com `USE_EXTERNAL_API=false`, utiliza o gateway em memória. Reinicie o servidor depois de alterar essa variável (ou recrie o container, caso esteja utilizando o Docker).

Caso já exista um banco de dados criado anteriormente, mantenha as credenciais correspondentes ao volume do PostgreSQL. Alterar o `.env` não altera automaticamente as credenciais do banco existente.

### Passo a Passo

```bash
# 1. Clonar o repositório
git clone https://github.com/BMO-O/SW_Manager_API_TEES

# 2. Acessar a pasta do projeto
cd SW_Manager_API_TEES

# 3. Configurar o .env conforme a seção anterior

# 4. Instalar as dependências
npm ci

# 5. Gerar o Prisma Client
npx prisma generate

# 6. Aplicar as migrations do banco (PostgreSQL em execução)
npx prisma migrate deploy

# 7. Compilar e iniciar a aplicação
npm run build
npm run start
```

Para executar em modo de desenvolvimento com reinicialização automática, utilize `npm run dev` após configurar o banco e gerar o Prisma Client.

## 🐳 Como Executar com Docker Compose

O arquivo `docker-compose.yml` define os serviços `postgres` e `api`, além do `pgadmin`, que pode ser iniciado opcionalmente pelo perfil `tools`.

Com o `.env` configurado e o Docker Desktop em execução:

```bash
# Iniciar os serviços e construir a imagem da API
docker compose up -d --build

# Verificar o estado dos serviços
docker compose ps

# Consultar os logs da API
docker compose logs --tail=100 api

# Parar os serviços
docker compose down
```

As migrations são aplicadas automaticamente na inicialização da API pelo Docker. Para iniciar também o pgAdmin, utilize `docker compose --profile tools up -d`.

A porta `3333` precisa estar livre para iniciar a API pelo Docker. Se a aplicação já estiver rodando localmente nessa porta, encerre o processo local antes de iniciar o serviço `api` no Compose.

---

O servidor iniciará, por padrão, na porta 3333:

- 🚀 API Base URL: `http://localhost:3333/api/v1`
- 📖 Documentação Swagger: `http://localhost:3333/api/docs/`
- Healthcheck: `http://localhost:3333/health`

---

## 📖 Documentação dos Endpoints (RESTful)

A documentação interativa está disponível no Swagger em `http://localhost:3333/api/docs/`.

### Catálogo de personagens

| Método | Endpoint | Descrição | Acesso | Status de Sucesso |
|---|---|---|---|---|
| `POST` | `/api/v1/characters` | Cadastra um personagem no catálogo | ADMIN | `201 Created` |
| `GET` | `/api/v1/characters` | Lista personagens com filtros e paginação | Público | `200 OK` |
| `GET` | `/api/v1/characters/stats` | Retorna estatísticas do catálogo | Público | `200 OK` |
| `GET` | `/api/v1/characters/:id` | Busca um personagem pelo ID | Público | `200 OK` |
| `PUT` | `/api/v1/characters/:id` | Atualiza os dados de um personagem | ADMIN | `200 OK` |
| `PATCH` | `/api/v1/characters/:id/evolve` | Evolui uma classe do personagem | ADMIN | `200 OK` |
| `DELETE` | `/api/v1/characters/:id` | Remove um personagem do catálogo | ADMIN | `204 No Content` |
| `GET` | `/api/v1/characters/swapi/search?nome=LUKE` | Busca um personagem na SWAPI ou no gateway em memória | Público | `200 OK` |
| `GET` | `/api/v1/swapi/search?nome=LUKE` | Busca externa por nome | Autenticado | `200 OK` |
| `GET` | `/api/v1/swapi/characters/:id` | Busca externa pelo ID | Autenticado | `200 OK` |

### Autenticação e caçadores

| Método | Endpoint | Descrição | Acesso | Status de Sucesso |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Cadastra um caçador | Público | `201 Created` |
| `POST` | `/api/v1/auth/login` | Realiza login e retorna o JWT | Público | `200 OK` |
| `GET` | `/api/v1/auth/me` | Retorna os dados do caçador autenticado | Autenticado | `200 OK` |
| `POST` | `/api/v1/auth/refresh-token` | Renova o JWT | Cookie HttpOnly | `200 OK` |
| `POST` | `/api/v1/auth/logout` | Encerra a sessão | Autenticado | `200 OK` |
| `PATCH` | `/api/v1/hunters/:id/role` | Altera a permissão de um caçador | ADMIN | `200 OK` |

As rotas `/api/v1/hunters`, `/api/v1/hunters/register` (POST), `/api/v1/hunters/login` (POST) e `/api/v1/me` (GET) também estão disponíveis para cadastro, login e consulta do perfil, respectivamente.

### Capturas

| Método | Endpoint | Descrição | Acesso | Status de Sucesso |
|---|---|---|---|---|
| `POST` | `/api/v1/me/personagens/capturar` | Captura um personagem | Autenticado | `201 Created` |
| `GET` | `/api/v1/me/personagens` | Lista as próprias capturas | Autenticado | `200 OK` |
| `DELETE` | `/api/v1/me/personagens/:capturaId` | Entrega um personagem capturado | Dono ou ADMIN | `204 No Content` |
| `POST` | `/api/v1/hunters/:id/captures` | Captura um personagem pelo ID do caçador | Próprio caçador | `201 Created` |
| `GET` | `/api/v1/hunters/:id/team` | Lista as capturas de um caçador | Próprio caçador ou ADMIN | `200 OK` |

### Autenticação pelo Swagger

Primeiro, cadastre um caçador utilizando `POST /api/v1/auth/register`. Exemplo:

```json
{
  "id": "hunter-1",
  "nome": "Han Solo",
  "idade": 35,
  "email": "han@example.com",
  "senha": "senhaExemplo123"
}
```

Realize o login em `POST /api/v1/auth/login`, utilizando o e-mail e a senha cadastrados. Copie o token retornado em `data.token`, clique em **Authorize** no Swagger e cole o token no campo `bearerAuth`, sem o prefixo `Bearer`.

Os caçadores são cadastrados inicialmente com o papel USER. Para criar o primeiro ADMIN no ambiente local, utilize o comando abaixo, substituindo `hunter-1` pelo ID da conta cadastrada:

```bash
docker compose exec api node dist/main/promote-admin.js hunter-1
```

Realize o login novamente após a promoção. Com o papel ADMIN, é possível cadastrar, atualizar e remover personagens do catálogo, evoluir classes e alterar as permissões dos caçadores.

### Regras de captura

- Cada caçador pode possuir até seis personagens capturados simultaneamente.
- Um personagem do catálogo só pode estar capturado por um caçador por vez.
- A captura pode ser feita pelo ID de um personagem local ou pelo nome de um personagem, importando-o da SWAPI quando necessário.
- Ao entregar um personagem, a captura é removida e o personagem volta a ficar disponível.
- O ID do caçador é obtido pelo JWT nas rotas `/api/v1/me/personagens`.

Exemplo de captura de um personagem local:

```json
{
  "characterId": "luke"
}
```

Para importar e capturar um personagem pelo nome, utilize o campo `nome` em vez de `characterId`.

---

## 🛡️ Validação e Tratamento de Erros

As entradas são validadas com Zod na camada HTTP antes de chegarem aos casos de uso. Erros de domínio e de persistência são tratados pelo middleware global, que evita expor detalhes internos da aplicação ao cliente.

A autenticação utiliza JWT e as senhas são armazenadas como hashes gerados pelo bcryptjs. As permissões de acesso são verificadas de acordo com os papéis USER e ADMIN (RBAC). O Refresh Token é armazenado em um cookie HttpOnly e é substituído a cada renovação. O logout invalida o JWT utilizado na requisição.

Por exemplo, uma requisição a uma rota protegida sem token retorna `401 Unauthorized`:

```json
{
  "status": "error",
  "message": "Token Bearer não fornecido."
}
```

Caso o usuário esteja autenticado, mas não possua a permissão necessária, a resposta será `403 Forbidden`.

---

## 🧪 Testes Automatizados

Os testes unitários utilizam repositórios em memória para verificar os casos de uso. Os testes de integração utilizam Supertest e um banco PostgreSQL separado. O Nock é utilizado para simular respostas da SWAPI durante os testes automatizados.

```bash
# Testes unitários
npm run test:unit

# Testes unitários com relatório de cobertura
npm run test:coverage

# Iniciar o banco de testes na porta 55432
docker compose -p swmanager-tests -f docker-compose.test.yml up -d --wait

# Testes de integração
npm run test:integration

# Parar o banco de testes
docker compose -p swmanager-tests -f docker-compose.test.yml down
```

A cobertura mínima configurada é de 80% nas camadas de domínio e aplicação, com verificação adicional de cobertura de ramificações superior a 80% por caso de uso.

Para verificar a qualidade e a compilação do código:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
```

---

## ☁️ Integração Contínua e Deploy

O workflow `.github/workflows/ci.yml` foi configurado para executar as verificações de código, os testes automatizados e o build a cada push ou pull request.

O `render.yaml` contém a configuração para hospedagem da API e do PostgreSQL no Render. A rota `/health` verifica a disponibilidade da API e a conexão com o banco. Os logs são registrados com Pino, utilizando JSON no ambiente de produção.

- URL de produção: pendente de publicação.
- Documentação Swagger em produção: pendente de publicação.

---

## 📝 Notas e Observações

- A busca na SWAPI consulta dados externos e não cadastra automaticamente o personagem no banco local. A importação é realizada durante a captura, quando necessário.
- O gateway em memória contém dados de exemplo para testes offline.
- Após alterar `USE_EXTERNAL_API`, reinicie a aplicação para carregar a configuração.
- Os valores enviados para raça, classe e aliança devem corresponder aos enums definidos pela aplicação. Nos exemplos, esses valores estão em letras maiúsculas.
- A SWAPI não disponibiliza todos os atributos utilizados pelo domínio local, como classes e alianças. Essas informações são tratadas como desconhecidas quando não estão disponíveis na importação.
- Alguns exercícios foram adaptados devido às diferenças entre os domínios de Pokémon e Star Wars, principalmente os que envolviam treinadores e times de Pokémon.

---

## 👤 Autor

Desenvolvido por [Breno Machado](https://github.com/BMO-O).

Estudante de Ciência da Computação.
