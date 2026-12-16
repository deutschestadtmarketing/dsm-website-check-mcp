import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { dsmWebsiteCheckAuth } from './lib/common/auth';
import { runWebsiteCheck } from './lib/actions/run-website-check';

export const dsmWebsiteCheck = createPiece({
  displayName: 'DSM Website Check',
  description:
    'Run German website SEO, AI readiness, GDPR, BFSG accessibility, and SPF/DKIM/DMARC e-mail security audits powered by Deutsche Stadtmarketing.',
  auth: dsmWebsiteCheckAuth,
  minimumSupportedRelease: '0.30.0',
  logoUrl: 'https://www.deutsche-stadtmarketing.de/logo/dsm-logo-800.png',
  categories: [PieceCategory.MARKETING, PieceCategory.DEVELOPER_TOOLS],
  authors: ['deutschestadtmarketing'],
  actions: [runWebsiteCheck],
  triggers: [],
});
