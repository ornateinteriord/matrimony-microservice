import { httpServerHandler } from 'cloudflare:node';
import http from 'node:http';
import app from './index.js';

const server = http.createServer(app);

export default httpServerHandler(server);
