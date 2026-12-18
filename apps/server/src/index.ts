import { createServer as createHttpServer, type Server } from 'node:http';
import { pathToFileURL } from 'node:url';

import { PROJECT_NAME } from '@orca/shared';

/** 服务监听端口，可通过环境变量覆盖。 */
export const PORT = Number(process.env['PORT'] ?? 3000);

/** `/health` 接口的响应体。 */
export interface HealthResponse {
  status: 'ok';
}

/**
 * 创建 HTTP 服务实例。
 *
 * 单独导出是为了让测试可以自己挑选端口（端口 0 由系统分配），
 * 而不必依赖 `start()` 里写死的端口。
 */
export function createServer(): Server {
  return createHttpServer((req, res) => {
    const url = req.url ?? '/';

    if (req.method === 'GET' && url === '/health') {
      const body: HealthResponse = { status: 'ok' };
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
      return;
    }

    if (req.method === 'GET' && url === '/') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ name: PROJECT_NAME, status: 'scaffold' }));
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

/** 启动服务并监听端口，返回 server 实例以便调用方关闭。 */
export function start(port: number = PORT): Server {
  const server = createServer();
  server.listen(port, () => {
    console.log(`[orca-server] 监听 http://localhost:${port}，健康检查 /health`);
  });
  return server;
}

// 直接执行本文件时启动服务；被测试导入时不启动。
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  start();
}
