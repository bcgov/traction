import { test } from '../../src/fixtures';
import { uniqueName } from '../../src/names';

test('issuer invites holder and both end up with an active connection', async ({
  tenants,
  signInAsTenant,
}) => {
  const issuer = await signInAsTenant(tenants.issuer);
  const holder = await signInAsTenant(tenants.holder);

  // Each side names the connection after the other party
  const holderAlias = uniqueName('to-holder');
  const issuerAlias = uniqueName('to-issuer');

  const invitationUrl = await issuer.invitations.createInvitation(holderAlias);
  await holder.connections.acceptInvitation(invitationUrl, issuerAlias);

  await holder.connections.expectConnection(issuerAlias, 'active');
  await issuer.connections.expectConnection(holderAlias, 'active');
});
