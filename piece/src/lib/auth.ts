import { PieceAuth } from '@activepieces/pieces-framework';
import { send } from './client';
import { headersFor, INTERNETDATA_API_URL } from './common';

export const internetdataAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `Create an account at https://app.internetdata.io and copy an API key from it. A free key, with no card, answers an address's country, network and ASN, Tor, relays and anycast.

A paid plan, at the volume you need, adds VPNs, proxies, hosting, the company and the abuse contact: https://internetdata.io/pricing`,
  required: true,
  validate: async ({ auth }) => {
    try {
      const { status, body } = await send(`${INTERNETDATA_API_URL}/api/v1/entitlement`, { method: 'GET', headers: headersFor(auth.trim()) });
      if (status === 200) {
        // A page that a proxy or a firewall on the way answers with is a 200 too, whatever the key.
        return typeof body === 'object' && body !== null && !Array.isArray(body)
          ? { valid: true }
          : { valid: false, error: 'Something other than InternetData answered: a proxy or a firewall on the way, say.' };
      }
      const refused = status === 401 || status === 403;
      return { valid: false, error: refused ? 'InternetData did not accept this API key.' : `InternetData answered ${status}: try again shortly.` };
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : String(error) };
    }
  },
});
