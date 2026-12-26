import type { Core } from '@strapi/strapi';

const ROLE_UID = 'plugin::users-permissions.role';
const PERMISSION_UID = 'plugin::users-permissions.permission';

/**
 * What an editorial account needs. "role.find" lets /api/users/me return the role;
 * the frontend grants access to /admin based on it.
 */
const ADMIN_ROLE_ACTIONS = [
  'plugin::users-permissions.user.me',
  'plugin::users-permissions.auth.changePassword',
  'plugin::users-permissions.auth.logout',
  'plugin::users-permissions.role.find',
];

/** Creates the role for website admins. It is only assigned by hand (Content Manager → User). */
async function ensureAdminRole(strapi: Core.Strapi) {
  const role =
    (await strapi.db.query(ROLE_UID).findOne({ where: { type: 'admin' } })) ??
    (await strapi.db.query(ROLE_UID).create({
      data: { name: 'Admin', description: 'Access to /admin on the website.', type: 'admin' },
    }));

  for (const action of ADMIN_ROLE_ACTIONS) {
    const where = { action, role: role.id };
    const existing = await strapi.db.query(PERMISSION_UID).findOne({ where });
    if (!existing) await strapi.db.query(PERMISSION_UID).create({ data: where });
  }
}

export default {
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureAdminRole(strapi);
  },
};
