import nodemailer from 'nodemailer';

export async function sendEmailNotification(to: string, subject: string, text: string) {
    // Cria uma conta de teste temporária automática no Ethereal
    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });

    const info = await transporter.sendMail({
        from: '"HemoApp - Gestão de Hemocentro" <no-reply@hemoapp.com>',
        to,
        subject,
        text,
    });

    // Retorna a URL de visualização do e-mail gerada pelo Ethereal
    const previewUrl = nodemailer.getTestMessageUrl(info);
    
    // EXIBE O LINK DIRETAMENTE NO TERMINAL DO VS CODE
    console.log("--------------------------------------------------");
    console.log("🔗 E-mail disparado com sucesso!");
    console.log("Visualização Ethereal:", previewUrl);
    console.log("--------------------------------------------------");

    return {
        success: true,
        messageId: info.messageId,
        previewUrl: previewUrl
    };
}