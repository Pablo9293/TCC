# HemoApp - Sistema de Gestão de Hemocentro

Sistema desenvolvido como Trabalho de Conclusão de Curso (TCC) para o IFRS, com foco na gestão de estoques de sangue e automação de notificações para captação de doadores.

##  Tecnologias Utilizadas
* **Backend:** Node.js, Express, TypeScript, Prisma ORM
* **Banco de Dados:** PostgreSQL
* **Serviço de E-mail (Notificações):** Nodemailer via *Ethereal Email* (SMTP de testes)
* **Frontend:** HTML5, Tailwind CSS

---

## ⚙️ Configuração e Execução do Projeto

1. Clone o repositório e acesse a pasta do projeto.
2. Instale as dependências:
   ```bash
   npm install

3. DATABASE_URL="postgresql://usuario:senha@localhost:5432/hemoapp?schema=public"
4. npx prisma migrate dev
5. npx tsx src/server.ts

## Documentação do Endpoint de Notificação por E-mail
Rota: POST /notifications/email

Serviço Utilizado: Nodemailer integrado ao ambiente de testes Ethereal Email.

Payload esperado (JSON):
{
  "email": "doador@teste.com",
  "subject": "Urgente: Convocação para Doação de Sangue",
  "message": "Olá, o seu tipo sanguíneo está com estoque crítico. Contamos com sua ajuda!"
}

## Respostas da API:

Sucesso (200 OK): Retorna confirmação de disparo, o ID da mensagem e a previewUrl (link gerado pelo Ethereal para pré-visualização web do e-mail).

Erro (400 / 500): Retorna mensagem informativa caso faltem campos obrigatórios ou ocorra falha interna no serviço SMTP.


