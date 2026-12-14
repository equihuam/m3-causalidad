"""Cruza el Excel Vevox con JSON de Quarto, sin dependencias externas.

Uso: python verificar-entregas.py reporte.xlsx carpeta_json salida.csv
No autentica personas ni certifica ejecución: verifica correspondencia e integridad.
"""
import csv
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path
import xml.etree.ElementTree as ET

NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
RECEIPT = re.compile(r'M3LIVE\|([a-f0-9-]{36})\|([^|\r\n]+)\|sha256=([a-f0-9]{64})')


def leer_respuestas(archivo):
    with zipfile.ZipFile(archivo) as z:
        strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            strings = [''.join(t.itertext()) for t in
                       ET.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si', NS)]
        # Se recorren las hojas: no se presupone el número de hoja ni la fila.
        for nombre in z.namelist():
            if not re.fullmatch(r'xl/worksheets/sheet\d+\.xml', nombre):
                continue
            filas = []
            for fila in ET.fromstring(z.read(nombre)).findall('.//s:row', NS):
                celdas = {}
                for celda in fila.findall('s:c', NS):
                    v, inline = celda.find('s:v', NS), celda.find('s:is', NS)
                    valor = (strings[int(v.text)] if celda.get('t') == 's' else v.text) if v is not None else ''.join(inline.itertext()) if inline is not None else ''
                    celdas[re.sub(r'\d', '', celda.get('r'))] = valor
                filas.append(celdas)
            cabecera = next((f for f in filas if 'First Name' in f.values()
                             and 'Response' in f.values()), None)
            if not cabecera:
                continue
            nombres = {v: k for k, v in cabecera.items()}
            for fila in filas:
                respuesta = fila.get(nombres['Response'], '')
                if not respuesta.startswith('M3LIVE|'):
                    continue
                yield {'nombre_vevox': (fila.get(nombres['First Name'], '') + ' ' +
                       fila.get(nombres['Last Name'], '')).strip(),
                       'respuesta_vevox': respuesta}


def cruzar(reporte, carpeta):
    archivos = {}
    for ruta in Path(carpeta).glob('*.json'):
        paquete = json.loads(ruta.read_text(encoding='utf-8-sig'))
        if 'evidencia' in paquete:
            archivos.setdefault(paquete['evidencia']['intento'], []).append((ruta, paquete))
    filas = list(leer_respuestas(reporte))
    intentos = [RECEIPT.search(f['respuesta_vevox']).group(1)
                for f in filas if RECEIPT.search(f['respuesta_vevox'])]
    for fila in filas:
        coincidencia = RECEIPT.search(fila['respuesta_vevox'])
        fila.update(intento='', resultado_R='', sha256='', archivo_json='', estado='recibo_invalido')
        if not coincidencia:
            continue
        intento, resultado, huella = coincidencia.groups()
        fila.update(intento=intento, resultado_R=resultado, sha256=huella)
        entradas = archivos.get(intento, [])
        if intentos.count(intento) > 1:
            fila['estado'] = 'intento_repetido_revisar_identidades'
        elif not entradas:
            fila['estado'] = 'falta_json'
        elif len(entradas) > 1:
            fila['estado'] = 'json_duplicado'
        else:
            ruta, paquete = entradas[0]
            evidencia = paquete['evidencia']
            # Mismo orden de claves y serialización compacta que JSON.stringify.
            contenido = json.dumps(evidencia, ensure_ascii=False, separators=(',', ':'))
            calculada = hashlib.sha256(contenido.encode('utf-8')).hexdigest()
            fila['archivo_json'] = ruta.name
            fila['estado'] = 'coincide' if (calculada == huella == paquete['sha256']
                                and evidencia['resultado_R'] == resultado) else 'evidencia_no_coincide'
        yield fila
    for intento, entradas in archivos.items():
        if intento not in intentos:
            for ruta, paquete in entradas:
                yield dict(nombre_vevox='', respuesta_vevox='', intento=intento,
                           resultado_R=paquete['evidencia'].get('resultado_R', ''),
                           sha256=paquete.get('sha256', ''), archivo_json=ruta.name,
                           estado='json_sin_entrega_vevox')


if __name__ == '__main__':
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    filas = list(cruzar(sys.argv[1], sys.argv[2]))
    if not filas:
        raise SystemExit('No se encontraron recibos. Revisar la hoja y formato del reporte.')
    with open(sys.argv[3], 'w', encoding='utf-8-sig', newline='') as f:
        campos = ['nombre_vevox', 'intento', 'resultado_R', 'sha256', 'archivo_json', 'estado', 'respuesta_vevox']
        escritor = csv.DictWriter(f, fieldnames=campos)
        escritor.writeheader()
        escritor.writerows(filas)
    for fila in filas:
        print(f"{fila['nombre_vevox'] or '(sin entrega)'}: {fila['estado']}")
