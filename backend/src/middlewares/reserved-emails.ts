import type { Core } from '@strapi/strapi';

/**
 * The frontend turns the addresses in ADMIN_CROSSPOST_EMAILS into admins. Public
 * registration does not verify email addresses, so nobody may sign up with one of
 * these addresses themselves. Admin accounts are created in the
 * Strapi admin (Content Manager → User).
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
