# 🩸 HemoApp - Sistema Integrado de Gestão de Hemocentros e Doações de Sangue

> **Trabalho de Conclusão de Curso (TCC)** — Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)  
> **Autor:** Pablo dos Santos Cupertino  
> **Tecnologias:** Node.js | TypeScript | Prisma ORM | PostgreSQL / SQLite | Express | HTML5 / JavaScript (ES6)

---

## 📌 Visão Geral do Sistema

O **HemoApp** é uma plataforma web desenvolvida para otimizar o fluxo de captação de sangue e gestão de estoques em hemocentros. O sistema conecta doadores e gestores em tempo real, aplicando arquitetura em camadas e **Padrões de Projeto (Design Patterns GoF)** para garantir escalabilidade, desacoplamento e manutenibilidade do código.

---

## 🏗️ Padrões de Projeto Implementados

### 1. 🎯 Padrão *Strategy* (Notificação Multicanal)
Permite o disparo dinâmico de notificações adaptadas ao canal de preferência cadastrado por cada doador (`EMAIL`, `SMS` ou `WHATSAPP`).
* **`NotificationStrategy`**: Interface genérica para envio de mensagens.
* **`EmailNotificationStrategy`**: Implementa integração com serviço de e-mail (ex: Ethereal/Nodemailer).
* **`SMSNotificationStrategy`**: Simula a entrega de mensagens via SMS.
* **`WhatsAppNotificationStrategy`**: Processa e formata mensagens direcionadas ao WhatsApp.
* **`NotificationContext`**: Executa a estratégia correta em tempo de execução com base no perfil do usuário.

### 2. 👁️ Padrão *Observer* (Ações Reativas à Doação)
Garante o desacoplamento das ações executadas imediatamente após o registro de uma doação (`POST /donations`).
* **`DonationSubject`**: Mantém a lista de observadores e notifica as alterações.
* **`StockObserver`**: Incrementa automaticamente a quantidade de bolsas de sangue no estoque (`Stock`) para o tipo doado.
* **`NotificationObserver`**: Dispara uma notificação automática de agradecimento e confirmação ao doador utilizando o padrão *Strategy*.

---

## ⚙️ Regras de Negócio e Funcionalidades

### 🩸 Painel do Doador (`telaDoador.html`)
* **Cadastro e Autenticação:** Registro individual com seleção do tipo sanguíneo e canal preferencial de comunicação (`EMAIL`, `SMS`, `WHATSAPP`).
* **Consulta de Elegibilidade:** Verificação em tempo real sobre a aptidão para realizar doação.
* **Bloqueio por Resguardo:** Cálculo de **60 dias de inaptidão temporária** a partir da data da última doação registrada.
* **Histórico do Doador:** Exibição da última doação e previsão exata para a próxima doação apta.

### 📊 Painel do Gestor (`telaGestor.html`)
* **Gerenciamento de Estoque Critico:** Monitoramento contínuo com alerta automático para tipos sanguíneos abaixo do limiar de segurança (15 bolsas).
* **Painel de Doadores Cadastrados:** Visualização da elegibilidade atual, histórico de doação recente e canal de contato de cada doador.
* **Disparo de Campanhas em Massa:** Envio direcionado de mensagens de convocação urgente por tipo sanguíneo (ex: `AB-`), respeitando estritamente o canal preferencial de cada doador apto.

---

## 🛠️ Tecno-Stack e Arquitetura do Backend

* **Linguagem:** TypeScript
* **Runtime:** Node.js
* **Framework Web:** Express
* **ORM:** Prisma ORM
* **Banco de Dados:** PostgreSQL / SQLite
* **Estilos & UI:** HTML5 semântico, CSS3 e JavaScript Vanilla no frontend

---

## 📁 Estrutura do Projeto

```text
TCC/
├── prisma/
│   └── schema.prisma            # Schemas e Models do Banco de Dados
├── src/
│   ├── controllers/
│   │   ├── NotificationController.ts # Endpoint unificado de notificações
│   │   └── UserController.ts         # Métodos de autenticação e listagem de doadores
│   ├── lib/
│   │   └── prisma.ts            # Instância global do Prisma Client
│   ├── observers/
│   │   ├── DonationObserver.ts   # Interface dos observadores
│   │   ├── DonationSubject.ts    # Subject (Notificador central)
│   │   ├── NotificationObserver.ts # Observador de envio de mensagens
│   │   └── StockObserver.ts      # Observador de atualização de estoque
│   ├── services/
│   │   └── emailService.ts       # Serviço auxiliar de integração de e-mail
│   ├── strategies/
│   │   ├── EmailNotificationStrategy.ts
│   │   ├── NotificationContext.ts
│   │   ├── NotificationStrategy.ts
│   │   ├── SMSNotificationStrategy.ts
│   │   └── WhatsAppNotificationStrategy.ts
│   └── server.ts                 # Configuração das rotas HTTP Express
├── telaDoador.html               # Frontend - SPA Doador
├── telaGestor.html               # Frontend - SPA Gestor
├── package.json
└── tsconfig.json

Como Executar o Projeto
1. Pré-requisitos
Node.js versão 18+ instalada.

Gerenciador de pacotes npm ou yarn.

2. Passo a Passo
# Clone o repositório
$ git clone [https://github.com/Pablo9293/TCC](https://github.com/Pablo9293/TCC)

# Acesse a pasta do projeto
$ cd TCC

# Instale as dependências
$ npm install

# Execute as migrações do Prisma para criar o banco de dados
$ npx prisma migrate dev

# (Opcional) Inicie o Prisma Studio para visualizar o banco
$ npx prisma studio

# Inicie o servidor em modo de desenvolvimento
$ npm run dev

O servidor backend estará disponível em http://localhost:3000.

 Principais Endpoints da API

----------------------------------------------------------------------------------------------------------------------
 Método        |Rota           | Descrição                                                                            |
 -------       |------------------------------------------------------------------------------------------------------
 Post          |/users         |Cadastra um novo doador ou gestor com canal preferencial.
 ---------------------------------------------------------------------------------------------------------------------|                             
 POST          |/login         |Autentica o usuário no sistema.   
 ---------------------------------------------------------------------------------------------------------------------|                                                    
 GET           |/donors        |Lista todos os doadores, calculando a elegibilidade (resguardo) e canal preferencial. |
----------------------------------------------------------------------------------------------------------------------|
|GET           |/stock         |Retorna a quantidade atual de bolsas e status do estoque por tipo sanguíneo.          |
----------------------------------------------------------------------------------------------------------------------|
|POST          |/donations     |Registra uma nova doação acionando os padrões Observer e Strategy.                    |
----------------------------------------------------------------------------------------------------------------------|
|POST          |/notifications |Dispara notificação direta respeitando a Strategy solicitada.                         |
----------------------------------------------------------------------------------------------------------------------|

Autor
Pablo dos Santos Cupertino

Graduando em Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)

Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul (IFRS - Campus Rio Grande)