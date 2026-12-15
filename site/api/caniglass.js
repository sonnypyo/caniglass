// Public ES module. Resolve data against the module URL when used on another origin.
import { shortlist } from '../compare.js';

export async function recommendDevices(requirements, limit = 3) {
  const response = await fetch(new URL('./devices.json', import.meta.url), { credentials: 'omit' });
  if (!response.ok) throw new Error('Catalog request failed (' + response.status + ')');
  const catalog = await response.json();
  if (catalog.schema_version !== 2) throw new Error('Unsupported catalog version');
  return {
    generated: catalog.generated,
    attribution: 'Can I Glass? · CC BY 4.0 · https://github.com/sonnypyo/caniglass',
    ...shortlist(catalog, requirements, limit),
  };
}
