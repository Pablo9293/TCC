# HemoApp – Sistema para Gestão e Captação Multicanal de Doadores de Sangue

> **Trabalho de Conclusão de Curso (TCC)** – Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)
> **Autor:** Pablo dos Santos Cupertino
> **Orientadora:** Beatriz Conceição da Costa
> **Instituição:** Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul – Campus Rio Grande
> **Tecnologias:** Node.js | TypeScript | Express | Prisma ORM | PostgreSQL | Nodemailer | HTML, Tailwind CSS e JavaScript

---

## Visão geral

O **HemoApp** é um protótipo acadêmico de plataforma web que reúne, em um único ambiente, a gestão de doadores, o histórico de doações, o acompanhamento do estoque por tipo sanguíneo, a verificação do intervalo mínimo entre doações e o envio de notificações pelo canal preferencial de cada doador.

O protótipo foi desenvolvido sem entrevistas com profissionais de hemocentros e sem avaliação em ambiente real. **Não realiza triagem clínica** e não determina a aptidão do doador: verifica apenas se o intervalo mínimo desde a última doação foi cumprido.

---

## Arquitetura

O código segue uma arquitetura em camadas fluindo de Controller para Service e, conforme a operação, para uma Strategy ou para o Prisma:

| Camada | Responsabilidade |
| --- | --- |
| Apresentação | Duas páginas HTML (`telaDoador.html` e `telaGestor.html`) que consomem a API |
| API / Controle | Servidor Express, rotas e controladores |
| Serviços e regras | Doações, estoque, intervalo mínimo e notificações |
| Persistência | Prisma ORM sobre PostgreSQL |
| Integrações externas | Nodemailer (e-mail de teste com Ethereal); SMS e WhatsApp simulados |

### Padrões de projeto

**Strategy (notificação multicanal).** Isola o comportamento de cada canal (`EMAIL`, `SMS`, `WHATSAPP`).
- `NotificationStrategy`: contrato comum de envio.
- `EmailNotificationStrategy`, `SMSNotificationStrategy` e `WhatsAppNotificationStrategy`: estratégias concretas.
- `NotificationContext`: recebe uma estratégia e delega a ela o envio.
- `strategyRegistry`: associa cada canal à sua estratégia.

**Observer (ações após o registro de uma doação).** Desacopla o registro da doação das ações que ocorrem depois dele.
- `DonationSubject`: mantém os observadores e os notifica.
- `StockObserver`: atualiza o estoque do tipo sanguíneo doado.
- `NotificationObserver`: envia o agradecimento ao doador usando a Strategy.

---

## Funcionalidades

### Painel do doador (`telaDoador.html`)
- Cadastro e login, com tipo sanguíneo, telefone e canal preferencial.
- Consulta da situação do intervalo mínimo e da **data estimada para nova doação**.
- Registro de doação, desabilitado enquanto o intervalo mínimo não for cumprido.
- Histórico de doações, da mais recente para a mais antiga.

### Painel do gestor (`telaGestor.html`)
- Estoque por tipo sanguíneo, com classificação ESTÁVEL ou CRÍTICO (menos de 15 bolsas).
- Lista de doadores com tipo sanguíneo, última doação e situação do intervalo mínimo.
- Campanhas de convocação por tipo sanguíneo, enviadas apenas a doadores com intervalo mínimo cumprido, pelo canal preferencial de cada um.
- Modo escuro, em Configurações.

### Regras do protótipo
- **Intervalo mínimo:** 60 dias para todos os doadores, definido em `src/config/rules.ts`. É uma simplificação: a norma do Ministério da Saúde distingue 2 meses para homens e 3 meses para mulheres, com limite anual de doações (BRASIL, 2017, Anexo IV, art. 37).
- **Estoque crítico:** menos de 15 bolsas. Valor definido para a prototipação, configurável pela variável de ambiente `CRITICAL_STOCK_THRESHOLD`; não corresponde a um critério normativo de hemocentro.
- **Canais:** o e-mail é enviado por Nodemailer com o serviço de testes Ethereal (não entrega mensagens a destinatários reais; o terminal mostra um link para visualizar a mensagem). SMS e WhatsApp são **simulados**: a mensagem é exibida no console do servidor.

---

## Estrutura do projeto

```text
TCC/
├── prisma/
│   ├── schema.prisma                 # Modelos do banco de dados
│   └── migrations/                   # Migrações
├── src/
│   ├── config/
│   │   └── rules.ts                  # Intervalo mínimo e limiar de estoque crítico
│   ├── controllers/                  # User, Donation, Stock e Notification
│   ├── errors/                       # Erro de negócio com código HTTP
│   ├── lib/
│   │   └── prisma.ts                 # Instância compartilhada do Prisma Client
│   ├── observers/                    # Subject, contrato e observadores
│   ├── services/                     # Doações, estoque, intervalo, notificações e e-mail
│   ├── strategies/                   # Contrato, contexto, estratégias e registro
│   ├── types/
│   │   └── notification.ts           # Tipo dos canais de notificação
│   └── server.ts                     # Registro das rotas
├── telaDoador.html                   # Interface do doador
├── telaGestor.html                   # Interface do gestor
├── package.json
└── tsconfig.json
```

---

## Como executar

### Pré-requisitos
-  Node.js e npm (projeto desenvolvido com a versão 25.8.0; o Express 5 exige ao menos a versão 18).
- PostgreSQL em execução e um banco criado para o projeto.

### Passo a passo

```bash
# Clonar o repositório
git clone https://github.com/Pablo9293/TCC
cd TCC

# Instalar as dependências
npm install
```

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO"

# Opcionais
PORT=3000
CRITICAL_STOCK_THRESHOLD=15
```

Depois:

```bash
# Criar as tabelas do banco
npx prisma migrate dev

# (Opcional) Visualizar o banco no Prisma Studio
npx prisma studio

# Iniciar o servidor em modo de desenvolvimento
npm run dev
```

A API fica disponível em `http://localhost:3000`. Para usar as interfaces, abra `telaDoador.html` e `telaGestor.html` no navegador (por exemplo, com a extensão Live Preview do VS Code).

> **Observação:** o gestor é criado diretamente no banco de dados; o cadastro pela aplicação cria apenas usuários com perfil de doador. O estoque de um tipo sanguíneo é criado na primeira doação desse tipo.

---

## Principais endpoints da API

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/users` | Cadastra doador com canal preferencial |
| POST | `/login` | Autentica por e-mail e senha |
| POST | `/forgot-password` | Redefine a senha a partir do e-mail cadastrado |
| GET | `/users/:id/donation-status` | Informa se o intervalo mínimo foi cumprido e a data estimada para nova doação |
| GET | `/users/:id/donations` | Histórico de doações, da mais recente para a mais antiga |
| GET | `/donors` | Lista doadores com tipo sanguíneo, última doação, situação do intervalo e canal preferencial |
| GET | `/stock` | Estoque por tipo sanguíneo, com a classificação ESTÁVEL ou CRÍTICO |
| POST | `/donations` | Registra a doação e aciona os observadores (estoque e agradecimento) |
| POST | `/notifications` | Envia uma notificação pelo canal informado ou, na ausência dele, pelo canal preferencial |

---

## Limitações do protótipo

- Senhas armazenadas sem hash, sem autenticação por token e sem autorização por perfil; a página do gestor é acessada diretamente, sem etapa de login.
- Verificação do intervalo mínimo feita na interface, e não no registro pela API.
- Intervalo único de 60 dias, sem considerar sexo do doador nem limite anual de doações.
- SMS e WhatsApp simulados; e-mail apenas em ambiente de teste (Ethereal).
- Testes funcionais realizados manualmente; não há suíte de testes automatizados.

---

## Autor

**Pablo dos Santos Cupertino**
Graduando em Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)
Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul – Campus Rio Grande

