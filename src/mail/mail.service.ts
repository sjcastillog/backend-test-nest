import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    this.createTransporter();
  }

  private createTransporter() {
    const mailHost = this.configService.get('mail.host');
    const mailPort = this.configService.get('mail.port');
    const mailUser = this.configService.get('mail.user');
    const mailPassword = this.configService.get('mail.password');

    if (!mailUser || !mailPassword || !mailHost) {
      this.logger.warn('Credenciales de email no configuradas completamente');
      this.transporter = null;
      return;
    }

    const mailConfig = {
      host: mailHost,
      port: parseInt(mailPort) || 465,
      secure: true,
      auth: {
        user: mailUser,
        pass: mailPassword,
      },
      tls: {
        ciphers: 'SSLv3',
        rejectUnauthorized: false,
      },
    };

    try {
      this.transporter = nodemailer.createTransport(mailConfig);
    } catch (error) {
      this.logger.error('Error creando transporter:', error.message);
      this.transporter = null;
    }
  }


  async sendPasswordReset(email: string, resetUrl: string, name: string) {
    if (!this.transporter) {
      throw new Error('Servicio de email no configurado');
    }

    const mailOptions = {
      from: `"NOTIFICACION" <${this.configService.get('mail.from')}>`,
      to: email,
      subject: 'Recuperación de Contraseña',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; color: white;">
            <h1 style="margin: 0; font-size: 28px;">Recuperación de Contraseña</h1>
          </div>
          
          <div style="padding: 20px;">
            <h2 style="color: #333;">Hola ${name},</h2>
            
            <p style="font-size: 16px; line-height: 1.6; color: #555;">
              Recibimos una solicitud para restablecer la contraseña de tu cuenta.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="display: inline-block; 
                        padding: 15px 30px; 
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white; 
                        text-decoration: none; 
                        border-radius: 25px;
                        font-weight: bold;
                        font-size: 16px;">
                Restablecer Contraseña
              </a>
            </div>
            
            <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p style="margin: 0; color: #856404;">
                <strong>Importante:</strong> Este enlace expirará en <strong>1 hora</strong>.
              </p>
            </div>
            
            <p style="font-size: 14px; color: #666;">
              Si no solicitaste este cambio, puedes ignorar este email.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          </div>
        </div>
      `,
    };

    try {
      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email de recuperación enviado a: ${email}`);
      return result;
    } catch (error) {
      this.logger.error(`Error enviando email: ${error.message}`);
      throw new Error(`Error enviando email: ${error.message}`);
    }
  }

}
