import { createServer, type Server } from 'node:http';
import { pathToFileURL } from 'node:url';

const DEFAULT_PORT = Number(process.env.PORT ?? 3002);

export interface AiServerHandle {
	server: Server;
	close(): Promise<void>;
}

/** Wires up the HTTP endpoints but does not call `server.listen()` - callers
 * pick the port (including 0, an ephemeral port for tests), the same way
 * pokepedia-battle's createBattleServer does. */
export function createAiServer(): AiServerHandle {
	const server = createServer((req, res) => {
		if (req.url === '/healthz') {
			res.writeHead(200, { 'content-type': 'text/plain' });
			res.end('ok');
			return;
		}
		res.writeHead(404);
		res.end();
	});

	return {
		server,
		close(): Promise<void> {
			return new Promise(resolve => server.close(() => resolve()));
		},
	};
}

// process.argv[1] can be relative while import.meta.url is always absolute,
// so resolve argv[1] before comparing (same check as pokepedia-battle).
const isMain = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
	const handle = createAiServer();
	handle.server.listen(DEFAULT_PORT, () => {
		console.log(`pokepedia-ai listening on :${DEFAULT_PORT}`);
	});
}
