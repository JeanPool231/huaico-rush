"""Huaico Rush · servidor local para jugar (lo usan iniciar.sh e iniciar.bat).

Igual que `python -m http.server`, pero:
- pide al navegador no guardar copias (así siempre carga la última versión del juego);
- sirve los .js con el tipo correcto también en Windows (si no, el navegador no carga los módulos).
"""
import http.server
import os
import sys


class Manejador(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.wasm': 'application/wasm',
        '.task': 'application/octet-stream',
        '.json': 'application/json',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print(f'Huaico Rush en http://localhost:{puerto}/index.html')
    http.server.ThreadingHTTPServer(('', puerto), Manejador).serve_forever()
