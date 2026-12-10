import { getStore } from '@netlify/blobs';
import { createHandler } from '../../lib/core.mjs';

export default createHandler(() => getStore({ name: 'gift', consistency: 'strong' }));

export const config = { path: '/api/*' };
