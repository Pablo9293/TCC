import express from 'express';
import cors from 'cors';
import { UserController } from './controllers/UserController';
import { NotificationController } from './controllers/NotificationController';

// Imports dos Padrões de Projeto (Observer & Strategy)
import { DonationSubject } from './observers/DonationSubject';
import { StockObserver } from './observers/StockObserver';
import { NotificationObserver } from './observers/NotificationObserver';
import { prisma } from './lib/prisma';

const app = express();

const userController = new UserController();
const notificationController = new NotificationController();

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

// 1. Rota de Estoque (Gestor) - Retorna todos os tipos sanguíneos com limiar de 15 bolsas para crítico
app.get('/stock', async (req, res) => {
    try {
        const bloodTypes = ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'];
        
        // Busca o estoque atual registrado no banco
        const existingStocks = await prisma.stock.findMany();

        // Mapeia para garantir que todos os tipos apareçam, aplicando o limiar de 15 bolsas
        const completeStock = bloodTypes.map(type => {
            const found = existingStocks.find(s => s.bloodType === type);
            const quantity = found ? found.quantity : 0;
            return {
                id: found ? found.id : `virtual-${type}`,
                bloodType: type,
                quantity: quantity,
                status: quantity < 15 ? 'CRÍTICO' : 'ESTÁVEL'
            };
        });

        res.json(completeStock);
    } catch (error) {
        console.error("Erro ao buscar estoque:", error);
        res.status(500).json({ error: "Erro interno ao buscar o estoque." });
    }
});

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

// 4. Rota para Registrar Nova Doação utilizando o Padrão Observer & Strategy
app.post('/donations', async (req, res) => {
    const { userId, bloodType, quantity } = req.body;

    if (!userId || !bloodType) {
        return res.status(400).json({ error: "userId e bloodType são obrigatórios." });
    }

    try {
        const qtdBolsas = quantity || 1;

        // 1. Registra a doação na tabela Donation
        const newDonation = await prisma.donation.create({
            data: {
                userId,
                donationDate: new Date()
            }
        });

        // 2. Aplicação do Padrão OBSERVER:
        const donationSubject = new DonationSubject();

        // Inscreve o observador que atualiza o estoque na tabela Stock
        donationSubject.subscribe(new StockObserver());

        // Inscreve o observador que gerencia as notificações dinamicamente com base no perfil do usuário
        donationSubject.subscribe(new NotificationObserver());

        // Dispara o evento notificando todos os observadores inscritos
        await donationSubject.notify({
            userId,
            bloodType,
            quantity: qtdBolsas
        });

        res.status(201).json({
            message: "Doação registrada, estoque atualizado e notificação enviada com sucesso!",
            donation: newDonation
        });

    } catch (error) {
        console.error("Erro ao registrar doação:", error);
        res.status(500).json({ error: "Erro interno ao registrar doação." });
    }
});

// 5. Rota Unificada para Disparo de Notificação (Suporta e-mail, SMS e WhatsApp via Strategy)
app.post('/notifications', (req, res) => notificationController.send(req, res));

// Inicialização do Servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT} `);
});