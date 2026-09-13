import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { sendEmailNotification } from './services/emailService';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Rota de Teste / Boas-vindas
app.get('/', (req, res) => {
    res.json({ message: "API do HemoApp rodando com sucesso! 🩸" });
});

// 1. Rota de Estoque (Gestor) - Consulta direta à tabela Stock
app.get('/stock', async (req, res) => {
    try {
        const stocks = await prisma.stock.findMany();
        res.json(stocks);
    } catch (error) {
        console.error("Erro ao buscar estoque:", error);
        res.status(500).json({ error: "Erro interno ao buscar o estoque." });
    }
});

// 2. Rota de Elegibilidade do Doador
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
        
        if (!lastDonation) {
            return res.json({
                isEligible: true,
                message: "Você nunca doou, está apto para a primeira doação!"
            });
        }

        const lastDate = new Date(lastDonation.donationDate);
        const today = new Date();
        
        // Regra: Homens podem doar a cada 60 dias (2 meses)
        const nextEligibleDate = new Date(lastDate);
        nextEligibleDate.setDate(nextEligibleDate.getDate() + 60);

        const isEligible = today >= nextEligibleDate;

        res.json({
            isEligible,
            lastDonationDate: lastDate,
            nextEligibleDate,
            message: isEligible 
                ? "Você está apto para realizar uma nova doação!" 
                : `Você só estará apto a doar a partir de ${nextEligibleDate.toLocaleDateString('pt-BR')}.`
        });

    } catch (error) {
        console.error("Erro ao verificar elegibilidade:", error);
        res.status(500).json({ error: "Erro interno ao verificar elegibilidade." });
    }
});

// 3. Rota para Registrar Nova Doação e atualizar o estoque
app.post('/donations', async (req, res) => {
    const { userId, bloodType, quantity } = req.body;

    if (!userId || !bloodType) {
        return res.status(400).json({ error: "userId e bloodType são obrigatórios." });
    }

    try {
        const qtdBolsas = quantity || 1;

        // Registra a doação e atualiza o estoque na tabela Stock utilizando transação
        const [newDonation] = await prisma.$transaction([
            prisma.donation.create({
                data: {
                    userId,
                    donationDate: new Date()
                }
            }),
            prisma.stock.upsert({
                where: { bloodType: bloodType },
                update: { quantity: { increment: qtdBolsas } },
                create: { bloodType: bloodType, quantity: qtdBolsas, status: "ESTÁVEL" }
            })
        ]);

        res.status(201).json({
            message: "Doação registrada e estoque atualizado com sucesso!",
            donation: newDonation
        });
    } catch (error) {
        console.error("Erro ao registrar doação:", error);
        res.status(500).json({ error: "Erro interno ao registrar doação." });
    }
});

// 4. Rota para Disparo de Notificação por E-mail (Requisito da Orientadora)
app.post('/notifications/email', async (req, res) => {
    const { email, subject, message } = req.body;

    if (!email || !subject || !message) {
        return res.status(400).json({ error: "E-mail, assunto e mensagem são obrigatórios." });
    }

    try {
        const result = await sendEmailNotification(email, subject, message);
        return res.status(200).json({
            success: true,
            message: "E-mail de notificação disparado com sucesso!",
            messageId: result.messageId,
            previewUrl: result.previewUrl // Link do Ethereal para visualizar o e-mail no navegador
        });
    } catch (error) {
        console.error("Erro ao enviar notificação:", error);
        return res.status(500).json({
            success: false,
            error: "Erro interno ao tentar enviar o e-mail."
        });
    }
});

// Inicialização do Servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT} `);
});