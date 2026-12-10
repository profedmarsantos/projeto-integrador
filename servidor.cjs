'use strict';

const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { readFile } = require('node:fs/promises');

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/editor.css', ['editor.css', 'text/css']],
  ['/core.js', ['core.js', 'text/javascript']],
  ['/editor.js', ['editor.js', 'text/javascript']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/pdf.js', ['pdf.js', 'text/javascript']],
  ['/sw.js', ['sw.js', 'text/javascript']],
]);

const port = Number(process.argv[2] ?? 8080);
for (const number of [1,2,3,4]) {
  const file = 'files/formulario/pagina-0'+number+'.webp';
  assets.set('/'+file,[file,'image/webp']);
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Use uma porta entre 1 e 65535. Exemplo: node servidor.cjs 8080');
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const asset = assets.get(req.url.split('?')[0]);
  if (!asset) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(path.join(__dirname, asset[0]));
    res.writeHead(200, {
      'Content-Type': asset[1] + '; charset=utf-8',
      'Content-Length': content.length,
      'Cache-Control': 'no-cache',
    });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    res.writeHead(500).end('Falha ao ler o arquivo do aplicativo.');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? 'Esta porta já está em uso. Escolha outra, por exemplo: node servidor.cjs 8081'
    : 'Falha ao iniciar o servidor: ' + error.message);
  process.exitCode = 1;
});
server.listen(port, '0.0.0.0', () => {
  console.log('Neste computador: http://localhost:' + port + '/');
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal) {
        console.log('Na rede local (' + address.address + '): http://' + address.address + ':' + port + '/');
      }
    }
  }
  console.log('Para encerrar, pressione Ctrl+C.');
});
