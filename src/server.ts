import express from 'express';
import cors from 'cors';
import { UserController } from './controllers/UserController';
import { NotificationController } from './controllers/NotificationController';
import { StockController } from './controllers/StockController';
import { DonationController } from './controllers/DonationController';

import { prisma } from './lib/prisma';

const app = express();

const userController = new UserController();
const notificationController = new NotificationController();
const stockController = new StockController();
const donationController = new DonationController();

app.use(cors());
app.use(express.json());

// Rota de Teste / Boas-vindas
app.get('/', (req, res) => {
    res.json({ message: "API do HemoApp rodando com sucesso! 🩸" });
});

// Rota de Cadastro de Usuários (Doador / Gestor)
app.post('/users', (req, res) => userController.create(req, res));

// Rota de Login de Usuários (Autenticação por e-mail e senha)
app.post('/login', (req, res) => userController.login(req, res));

// Rota de Recuperação / Redefinição de Senha
app.post('/forgot-password', (req, res) => userController.resetPassword(req, res));

// 1. Rota de Estoque (Gestor) - Retorna todos os tipos sanguíneos, classificando como crítico abaixo do limiar configurado
app.get('/stock', (req, res) => stockController.list(req, res));

// 2. Rotas do intervalo minimo para nova doacao e do historico de doacoes
app.get('/users/:id/donation-status', (req, res) => userController.donationStatus(req, res));
app.get('/users/:id/donations', (req, res) => userController.donationHistory(req, res));

// 3. Rota para Listar Todos os Doadores (Redirecionada para o método listDonors do UserController)
// Isso garante que preferredChannel e phone sejam devolvidos corretamente!
app.get('/donors', (req, res) => userController.listDonors(req, res));

// 4. Rota para Registrar Nova Doação (aciona o Observer: estoque e agradecimento)
app.post('/donations', (req, res) => donationController.register(req, res));

// 5. Rota Unificada para Disparo de Notificação (Suporta e-mail, SMS e WhatsApp via Strategy)
app.post('/notifications', (req, res) => notificationController.send(req, res));

// Inicialização do Servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT} `);
});
