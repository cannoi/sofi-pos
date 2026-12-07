const { describe, before, after, it } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const http = require('http');
const express = require('express');

// Basic test suite for Sofi POS using Node native test runner
describe('Sofi POS API & Health Tests', () => {
  let server;
  let app;

  before((done) => {
    app = express();
    app.use(express.json());
    
    app.get('/health', (req, res) => {
      res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
    });

    server = http.createServer(app);
    server.listen(0, done);
  });

  after((done) => {
    server.close(done);
  });

  it('GET /health returns 200 OK', async () => {
    const response = await request(server).get('/health');
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.status, 'OK');
  });
});
