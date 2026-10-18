import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export class UserController {
  /**
   * Método para cadastrar um novo doador no sistema
   */
  async create(req: Request, res: Response) {
    try {
      const { name, email, password, bloodType, phone, preferredChannel, channelPreference } = req.body;

      if (!name || !email || !password || !bloodType) {
        return res.status(400).json({ 
          error: 'Campos obrigatórios ausentes. Preencha name, email, password e bloodType.' 
        });
      }

      const userExists = await prisma.user.findUnique({
        where: { email }
      });

      if (userExists) {
        return res.status(400).json({ error: 'E-mail já cadastrado no sistema.' });
      }

      const canalEscolhido = preferredChannel || channelPreference || 'EMAIL';

      const user = await prisma.user.create({
        data: {
          name,
          email,
          password,
          bloodType,
          phone,
          preferredChannel: canalEscolhido,
          role: 'DONOR'
        }
      });

      return res.status(201).json({
        message: 'Doador cadastrado com sucesso!',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          bloodType: user.bloodType,
          preferredChannel: user.preferredChannel
        }
      });
    } catch (error) {
      console.error('Erro ao cadastrar usuário:', error);
      return res.status(500).json({ error: 'Erro interno ao cadastrar usuário.' });
    }
  }

  /**
   * Método de autenticação para login via e-mail e senha
   */
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Informe o e-mail e a senha.' });
      }

      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      }

      return res.json({
        message: 'Login realizado com sucesso!',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          bloodType: user.bloodType,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Erro ao realizar login:', error);
      return res.status(500).json({ error: 'Erro interno ao realizar login.' });
    }
  }

  /**
   * Método para listar doadores cadastrados (utilizado na telaGestor.html)
   */
  async listDonors(req: Request, res: Response) {
    try {
      // Busca os doadores trazendo a doação mais recente para verificar o resguardo
      const donors = await prisma.user.findMany({
        where: { role: 'DONOR' },
        include: {
          donations: {
            orderBy: { donationDate: 'desc' },
            take: 1
          }
        }
      });

      const AGORA = new Date();
      const DIAS_RESGUARDO = 60;

      const formattedDonors = donors.map(donor => {
        // Verifica se há doação registrada na tabela Donation ou se usa a data da model User
        const lastDonationRecord = donor.donations[0];
        const lastDonationDateRaw = lastDonationRecord 
          ? lastDonationRecord.donationDate 
          : donor.lastDonationDate;

        const lastDonation = lastDonationDateRaw ? new Date(lastDonationDateRaw) : null;
        let isEligible = true;

        if (lastDonation) {
          const diffTime = Math.abs(AGORA.getTime() - lastDonation.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays < DIAS_RESGUARDO) {
            isEligible = false;
          }
        }

        return {
          id: donor.id,
          name: donor.name,
          email: donor.email,
          phone: donor.phone,
          bloodType: donor.bloodType,
          preferredChannel: donor.preferredChannel || 'EMAIL',
          lastDonationDate: lastDonation ? lastDonation.toLocaleDateString('pt-BR') : 'Nunca doou',
          isEligible: isEligible
        };
      });

      return res.json(formattedDonors);
    } catch (error) {
      console.error('Erro ao listar doadores:', error);
      return res.status(500).json({ error: 'Erro interno ao listar doadores.' });
    }
  }
}