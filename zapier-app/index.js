'use strict';

const authentication = require('./authentication');
const websiteCheckCreate = require('./creates/website_check');

const addAuthHeader = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers.Accept = 'application/json';
  const apiKey = bundle.authData && typeof bundle.authData.api_key === 'string'
    ? bundle.authData.api_key.trim()
    : '';
  if (apiKey) {
    request.headers.Authorization = `Bearer ${apiKey}`;
  }
  return request;
};

const handleErrorResponse = (response, z) => {
  if (response.status >= 400) {
    const json = response.json || {};
    const errMsg = (json.error && json.error.message) || response.content || `HTTP ${response.status}`;
    if (response.status === 401) {
      throw new z.errors.RefreshAuthError(`Authentication failed: ${errMsg}`);
    }
    if (response.status === 429) {
      throw new z.errors.ThrottledError(`Rate limit exceeded: ${errMsg}`, 300);
    }
    throw new z.errors.Error(errMsg, (json.error && json.error.code) || 'ApiError', response.status);
  }
  return response;
};

module.exports = {
  version: require('./package.json').version,
  platformVersion: '15.12.0',

  authentication,

  beforeRequest: [addAuthHeader],
  afterResponse: [handleErrorResponse],

  triggers: {},
  searches: {},

  creates: {
    [websiteCheckCreate.key]: websiteCheckCreate,
  },
};
