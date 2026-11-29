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
app.post('/forgot-password', async (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.status(400).json({ error: "E-mail e nova senha são obrigatórios." });
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return res.status(404).json({ error: "Usuário não encontrado com este e-mail." });
        }

        // Atualiza a senha do usuário no banco
        await prisma.user.update({
            where: { email },
            data: { password: newPassword }
        });

        return res.json({ message: "Senha redefinida com sucesso! Você já pode fazer login." });
    } catch (error) {
        console.error("Erro ao redefinir senha:", error);
        return res.status(500).json({ error: "Erro interno ao redefinir senha." });
    }
});

// 1. Rota de Estoque (Gestor) - Retorna todos os tipos sanguíneos, classificando como crítico abaixo do limiar configurado
app.get('/stock', (req, res) => stockController.list(req, res));

// 2. Rota de Elegibilidade do Doador Individual (com Nome e Tipo Sanguíneo)
app.get('/users/:id/eligibility', async (req, res) => {
    const { id } = req.params;

    try {
        const user = await prisma.user.findUnique({
            where: { id },
            include: { donations: { orderBy: { donationDate: 'desc' }, take: 1 } }
        });

        if (!user) {
            return res.status(404).json({ error: "Usuário não encontrado." });
        }

        const lastDonation = user.donations[0];
        
        // Se o usuário nunca doou, exibe mensagem limpa para primeira doação
        if (!lastDonation) {
            return res.json({
                name: user.name,
                bloodType: user.bloodType,
                isEligible: true,
                message: "Você está apto para realizar a sua primeira doação!"
            });
        }

        const lastDate = new Date(lastDonation.donationDate);
        const today = new Date();
        
        // Regra: Período de inaptidão de 60 dias
        const nextEligibleDate = new Date(lastDate);
        nextEligibleDate.setDate(nextEligibleDate.getDate() + 60);

        const isEligible = today >= nextEligibleDate;

        res.json({
            name: user.name,
            bloodType: user.bloodType,
            isEligible,
            lastDonationDate: lastDate,
            nextEligibleDate,
            message: isEligible 
                ? "Você já completou o período de inaptidão e está apto para uma nova doação!" 
                : `Você só estará apto a doar a partir de ${nextEligibleDate.toLocaleDateString('pt-BR')}.`
        });

    } catch (error) {
        console.error("Erro ao verificar elegibilidade:", error);
        res.status(500).json({ error: "Erro interno ao verificar elegibilidade." });
    }
});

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