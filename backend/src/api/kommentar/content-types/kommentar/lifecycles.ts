import type { Event } from "@strapi/database/dist/lifecycles";

/**
 * Notifies the author as soon as their comment is approved.
 * Sending requires a configured email provider (config/plugins.ts).
 */
const UID = 'api::kommentar.kommentar';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export default {
  async beforeUpdate(event: Event) {
    // Remember the previous state: the admin sends all fields when saving.
    const previous = await strapi.db.query(UID).findOne({ where: event.params.where });
    event.state.wasApproved = previous?.isApproved === true;
  },

  async afterUpdate(event: Event) {
    if (event.state.wasApproved || event.result?.isApproved !== true) return;

    try {
      const kommentar = await strapi.db.query(UID).findOne({
        where: { id: event.result.id },
        populate: ['user', 'rezension'],
      });
      const to = kommentar?.user?.email;
      if (!to) return;

      const name = kommentar.name ?? '';
      const title = kommentar.rezension?.title ?? 'eine Rezension';

      await strapi.plugin('email').service('email').send({
        to,
        subject: 'Dein Kommentar wurde freigeschaltet – roterdorn.de',
        text: `Hallo ${name},\n\ndein Kommentar zu "${title}" wurde freigegeben und ist jetzt öffentlich sichtbar.\n\nViele Grüße\nDas roterdorn-Team`,
        html: `<p>Hallo ${escapeHtml(name)},</p><p>dein Kommentar zu <strong>${escapeHtml(title)}</strong> wurde freigegeben und ist jetzt öffentlich sichtbar.</p><p>Viele Grüße<br>Das roterdorn-Team</p>`,
      });
    } catch (err) {
      // A mail error must not prevent the approval.
      strapi.log.error('Comment notification failed:', err);
    }
  },
};
