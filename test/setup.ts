import 'reflect-metadata';

if (!global.crypto) {
  const { randomUUID } = require('crypto');
  global.crypto = {
    randomUUID: randomUUID,
  } as any;
}

jest.setTimeout(10000);

global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};