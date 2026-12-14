"""Consolida paquetes v02 locales o descargados de Drive y coteja un Excel Vevox.
Uso: python consolidar-entregas.py carpeta_json salida.json [reporte_vevox.xlsx | captura_ui.json]
Los archivos de entrada se conservan. No escribe Drive ni Sheets.
"""
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
from datetime import datetime, timezone


def consolidar(carpeta, reporte=None):
    spec = importlib.util.spec_from_file_location('vevox', Path(__file__).parents[1] / 'verificar-entregas.py')
    vevox = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(vevox)
    respuestas = {}
    captura_ui = bool(reporte and Path(reporte).suffix.lower() == '.json')
    if reporte:
        if captura_ui:
            captura = json.loads(Path(reporte).read_text(encoding='utf-8-sig'))
            if captura.get('version') != 'm3-vevox-captura-ui-v01':
                raise ValueError('Versión de captura UI desconocida.')
            fuente = captura['filas']
        else:
            fuente = vevox.leer_respuestas(reporte)
        for fila in fuente:
            recibo = vevox.RECEIPT.search(fila['respuesta_vevox'])
            if recibo:
                respuestas.setdefault(recibo.group(1), []).append((fila, recibo))
    entregas = []
    vistos = set()
    for ruta in sorted(Path(carpeta).glob('*.json')):
        original = json.loads(ruta.read_text(encoding='utf-8-sig'))
        paquete = original.get('paquete', original)
        if 'evidencia_json' not in paquete:
            continue
        texto = paquete['evidencia_json']
        if hashlib.sha256(texto.encode('utf-8')).hexdigest() != paquete['sha256']:
            raise ValueError('Huella alterada: ' + ruta.name)
        evidencia = json.loads(texto)
        intento = evidencia['intento']
        if intento in vistos:
            raise ValueError('Intento duplicado: ' + intento)
        vistos.add(intento)
        filas = respuestas.get(intento, [])
        cotejo = {'estado': 'pendiente', 'nombre_vevox': None}
        if len(filas) > 1:
            cotejo['estado'] = 'intento_repetido_revisar'
        elif filas:
            fila, recibo = filas[0]
            cotejo = {'estado': 'coincide_ui' if captura_ui else 'coincide', 'nombre_vevox': fila['nombre_vevox'],
                      'respuesta_vevox': fila['respuesta_vevox']}
            if recibo.group(2) != evidencia['resultado_R'] or recibo.group(3) != paquete['sha256']:
                cotejo['estado'] = 'contenido_no_coincide'
            elif fila['nombre_vevox'] != evidencia['participante']['nombre']:
                cotejo['estado'] = 'nombre_no_coincide'
        elif reporte:
            cotejo['estado'] = 'sin_respuesta_vevox'
        entregas.append({'archivo_original': ruta.name,
                         'acuse_servidor': original.get('acuse'),
                         'evidencia': evidencia, 'sha256': paquete['sha256'],
                         'cotejo_vevox': cotejo})
    if not entregas:
        raise ValueError('No hay paquetes v02 para consolidar.')
    return {'version': 'm3-consolidado-v01',
            'generado_utc': datetime.now(timezone.utc).isoformat(),
            'fuente_cotejo': 'captura_interfaz_participante' if captura_ui else 'reporte_excel' if reporte else None,
            'entregas': entregas,
            'intentos_vevox_sin_json': sorted(set(respuestas) - vistos)}


if __name__ == '__main__':
    if len(sys.argv) not in (3, 4):
        raise SystemExit(__doc__)
    destino = Path(sys.argv[2]).resolve()
    if destino.parent == Path(sys.argv[1]).resolve():
        raise SystemExit('Guarda el consolidado fuera de la carpeta de originales.')
    datos = consolidar(sys.argv[1], sys.argv[3] if len(sys.argv) == 4 else None)
    destino.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"{len(datos['entregas'])} entregas consolidadas. Acuses y cotejos conservan su estado real.")
