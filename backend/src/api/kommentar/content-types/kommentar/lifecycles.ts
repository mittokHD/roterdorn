import type { Event } from "@strapi/database/dist/lifecycles";

/**
 * Benachrichtigt den Verfasser, sobald sein Kommentar freigeschaltet wird.
 * Für den Versand muss ein E-Mail-Provider konfiguriert sein (config/plugins.ts).
 */
const UID = 'api::kommentar.kommentar';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export default {
  async beforeUpdate(event: Event) {
    // Vorherigen Stand merken: Der Admin sendet beim Speichern alle Felder mit.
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
      // Ein Mailfehler darf die Freischaltung nicht verhindern.
      strapi.log.error('Kommentar-Benachrichtigung fehlgeschlagen:', err);
    }
  },
};
