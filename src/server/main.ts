import { readConfig } from '../platform/config.ts';
import { buildApp } from './buildApp.ts';

const { host, port, ...security } = readConfig(process.env);
await buildApp({ ...security, log: true }).listen({ host, port });
