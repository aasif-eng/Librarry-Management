import { query } from '../config/db.js';

export async function logActivity({ admin_id = null, action = '', entity = '', entity_id = null, details = {}, ip_address = null }) {
  try {
    await query('INSERT INTO activity_log (admin_id, action, entity, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?)', [
      admin_id,
      action,
      entity,
      entity_id ? String(entity_id) : null,
      JSON.stringify(details || {}),
      ip_address
    ]);
  } catch (err) {
    // swallow errors to avoid crashing main flow
    console.error('Failed to write activity log', err);
  }
}

export default logActivity;
