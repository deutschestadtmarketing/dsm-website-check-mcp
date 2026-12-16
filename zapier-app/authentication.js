'use strict';

const DEFAULT_API_ENDPOINT = 'https://www.deutsche-stadtmarketing.de/api/v1/check.php';

const resolveEndpoint = (authData = {}) => {
  const raw = typeof authData.api_base_url === 'string' ? authData.api_base_url.trim() : '';
  if (!raw) return DEFAULT_API_ENDPOINT;
  if (/\.php(\?|$)/i.test(raw)) return raw;
  return `${raw.replace(/\/+$/, '')}/check.php`;
};

const testAuth = async (z, bundle) => {
  const endpoint = resolveEndpoint(bundle.authData);
  const response = await z.request({
    url: endpoint,
    method: 'GET',
    params: { health: '1' },
  });

  const data = response.json || (typeof response.content === 'string' ? JSON.parse(response.content) : {});
  if (!data || data.ok !== true) {
    throw new z.errors.Error('Unexpected health check response from Deutsche Stadtmarketing API.');
  }

  return {
    status: data.status || 'healthy',
    mode: data.mode || 'public_demo',
    api_version: data.api_version || '1.0.0',
  };
};

module.exports = {
  type: 'custom',
  test: testAuth,
  fields: [
    {
      key: 'api_key',
      label: 'API Key (Optional)',
      type: 'password',
      required: false,
      helpText:
        'Leave blank to use the free public mode (10 checks/hour). Request a higher-volume API key at https://www.deutsche-stadtmarketing.de/kontakt/.',
    },
    {
      key: 'api_base_url',
      label: 'API Endpoint Override (Optional)',
      type: 'string',
      required: false,
      default: DEFAULT_API_ENDPOINT,
      helpText: 'Default: https://www.deutsche-stadtmarketing.de/api/v1/check.php',
    },
  ],
  connectionLabel: (z, bundle) => {
    const mode = bundle.inputData && bundle.inputData.mode ? bundle.inputData.mode : 'connected';
    return `Deutsche Stadtmarketing (${mode})`;
  },
  resolveEndpoint,
};
