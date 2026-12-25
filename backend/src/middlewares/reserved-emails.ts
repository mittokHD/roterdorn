import type { Core } from '@strapi/strapi';

/**
 * Das Frontend macht die Adressen aus ADMIN_CROSSPOST_EMAILS zu Admins. Die
 * öffentliche Registrierung prüft keine E-Mail-Adresse, deshalb darf sich
 * niemand selbst mit einer dieser Adressen anmelden. Admin-Konten werden im
 * Strapi-Admin angelegt (Content Manager → User).
 */
const REGISTER_PATH = /^\/api\/auth\/local\/register\/?$/i;

const reservedEmails: Core.MiddlewareFactory = () => async (ctx, next) => {
  if (ctx.method === 'POST' && REGISTER_PATH.test(ctx.path)) {
    const reserved = (process.env.ADMIN_CROSSPOST_EMAILS || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const email = String(ctx.request.body?.email || '').trim().toLowerCase();

    if (reserved.includes(email)) {
      return ctx.badRequest('Diese E-Mail-Adresse kann nicht registriert werden.');
    }
  }

  await next();
};

export default reservedEmails;
