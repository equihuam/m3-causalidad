# Recepción Drive + Sheets + Vevox (borrador v0.2)

**Actualización:** el receptor ya fue autorizado y desplegado. Se comprobaron recepción, acuses y reenvío sin duplicación con A/B; el cotejo Vevox quedó como `coincide_ui`. Véase [PRUEBA-REMOTA.md](PRUEBA-REMOTA.md) para los resultados vigentes y el consolidado privado. La exportación Excel nueva sigue pendiente.

## Registro anterior a la autorización

Estado de preparación inicial del 14 de diciembre de 2026: código preparado y probado localmente, dos paquetes completos generados con R real en el navegador, carpeta y hoja privadas creadas. **El envío y el acuse remotos siguen pendientes de la autorización inicial de Apps Script.** No se ha afirmado recepción en Google ni creado un acuse remoto ficticio. No está incorporado al libro.

## Recursos preparados

- [Carpeta privada de pruebas](https://drive.google.com/drive/folders/13C7gWJSrVpBoofqOSPtOMkkeHpeY3ljR).
- [Registro nativo en Sheets](https://docs.google.com/spreadsheets/d/1rPkbCYj6IXGmfKNrbeegHnRHr3I0ZG9gUBLA_yC3Waw/edit?usp=drivesdk), pestaña `Entregas`, encabezados B5:M5. Importado desde plantilla XLSX y revisado en el navegador. Permisos consultados: sólo propietario, sin acceso público.
- [Proyecto Apps Script](https://script.google.com/home/projects/1FoA-wcXhSzrVtfWBS9jdlLpWbDAbBJWHipkaDU7-evWB5TMRw40GZALZ/edit), nombre `M3 2027 - Receptor Quarto Vevox (PROTOTIPO)`. Se cargó y guardó [Code.gs](apps-script/Code.gs). Nueva implementación preparada como App web, ejecutar como propietario y acceso **Solo yo**. Google mostró «La app web exige que autorices el acceso a tus datos».
- [Fuente Quarto v0.2](../hibrido-entregas-drive.qmd) y [configuración de URL](../receptor-drive.js). La URL queda vacía hasta obtener y verificar la dirección `/exec`; el botón de entrega permanece desactivado.
- [Prototipo local](http://127.0.0.1:8765/hibrido-entregas-drive.html), mientras esté activo el servidor local del laboratorio.

El navegador Edge se cerró al intentar abrir la pantalla de autorización; no se otorgaron permisos. Para continuar, reabrir el proyecto, revisar la implementación y completar la autorización personalmente. DriveApp y SpreadsheetApp pueden solicitar permisos amplios sobre Drive y Sheets, no limitados técnicamente a la carpeta. El código configura exclusivamente los IDs anteriores, pero eso no reduce el alcance OAuth concedido por Google. El manifiesto [appsscript.json](apps-script/appsscript.json) documenta los alcances requeridos; no se editó todavía el manifiesto remoto.

## Lo implementado

Quarto conserva una elección de participante ficticio, tres respuestas (unidad experimental, predicción e interpretación), código R completo, resultado exportado desde R, versión de datos, versión de actividad, UUID y fecha del cliente. La versión 0.1 se conserva separada. El piloto no migra todavía las ocho preguntas del diagnóstico completo ni las de sesión 5.

El paquete v0.2 tiene dos campos: `evidencia_json`, con la cadena exacta del objeto de evidencia, y `sha256`, calculada sobre sus bytes UTF-8. Esto evita discrepancias de serialización al verificar la huella en distintos lenguajes. No se interpreta el código enviado ni se ejecuta en el servidor: se almacena como texto.

El receptor valida tamaño (100 KB), actividad, versión, UUID, huella, datos de ensayo y respuestas. Sólo acepta **PRUEBA A/B con número 0** y los resultados permitidos del ejercicio. Esta restricción evita usar inadvertidamente el piloto con alumnos reales. No es autenticación: ambos nombres siguen siendo declarados.

Al recibir, usa bloqueo para serializar escrituras, guarda un JSON por UUID en Drive y agrega una fila al registro. El acuse sólo se devuelve tras confirmar ambas operaciones. Contiene UUID, huella, hora UTC del servidor, folio y estado de identidad. Si la escritura del índice falla después de guardar el archivo, el reintento recupera el archivo y completa el registro con el mismo folio. Si el mismo UUID contiene otra huella, rechaza el conflicto. No se sobrescriben entregas.

La página envía por formulario POST y abre el acuse en otra pestaña: **abrir la pestaña no equivale a recepción**. La confirmación es la página «Entrega recibida» con folio. No se usa `fetch` en modo `no-cors` ni se interpreta una respuesta opaca como éxito. Se conserva la descarga del JSON como respaldo; `doGet` ofrece un formulario para cargar ese archivo si el envío directo falla. El funcionamiento de los redireccionamientos y la sesión Google debe comprobarse en el piloto remoto.

El mismo UUID y huella van al recibo que el alumno pega en Vevox. Quarto no lee la identidad del iframe. El cotejo por reporte Vevox y JSON distingue nombre declarado, nombre en Vevox y coincidencia de contenido. Una coincidencia no prueba identidad institucional ni autoría del código. La huella no es una firma digital.

## Pruebas que sí se hicieron

1. Compilación independiente de los tres prototipos con `../compilar-prototipo.ps1`, sin compilar ni modificar el libro.
2. Carga del nuevo prototipo con iframe Vevox y webR. PRUEBA A produjo resultado 2 y PRUEBA B resultado 3 mediante el ajuste artificial documentado. Ambos paquetes se descargaron del navegador y están en [evidencias-locales/paquetes/](evidencias-locales/paquetes/).
3. La edición del código invalidó el recibo anterior. Cambiar respuestas obliga a regenerar el paquete.
4. El mismo código Apps Script pasó [probar-receptor.cjs](probar-receptor.cjs) con dobles locales de Drive, Sheets y Utilities: recepción A/B, acuse, reenvío idempotente, huella alterada, conflicto, nombre ajeno al piloto, límite de tamaño y recuperación tras fallo del índice. También validó los dos paquetes reales del navegador. **Estos acuses son simulaciones locales, no prueba del servicio remoto.**
5. [consolidar-entregas.py](consolidar-entregas.py) verificó las huellas y produjo [consolidado-local-sin-acuse-remoto.json](evidencias-locales/consolidado-local-sin-acuse-remoto.json). Conserva `acuse_servidor: null` y cotejo Vevox `pendiente`; estas entregas v02 aún no se enviaron a Vevox.
6. Verificación de permisos de carpeta y hoja mediante metadatos, y revisión visual de la hoja nativa. La utilidad auxiliar de formato XLSX encontró una incompatibilidad de Windows (`os.fchmod`); no afectó la importación nativa ni la revisión visual. La plantilla temporal no es un entregable.

Para reproducir pruebas locales:

```powershell
node probar-receptor.cjs
python consolidar-entregas.py evidencias-locales/paquetes evidencias-locales/consolidado-local-sin-acuse-remoto.json
```

## Completar la prueba remota

1. En el proyecto Apps Script, completar la autorización del propietario y la implementación privada **Solo yo**. No habilitar acceso anónimo para resolver un problema de sesión. Si Google presenta advertencias o permisos que no se desean conceder, detener ese flujo y conservar el prototipo local.
2. Copiar la URL observada de la app web que termina en `/exec` a `../receptor-drive.js`. Recompilar. No usar el enlace del editor ni `/dev`, ni colocar credenciales en el HTML.
3. En un navegador donde esté abierta la cuenta propietaria, generar y entregar PRUEBA A desde Quarto. Comprobar visualmente el acuse y luego consultar Drive y Sheets: un archivo y una fila con el mismo UUID/huella/folio. Reenviar el mismo paquete: debe conservar folio y no duplicar fila ni archivo.
4. Repetir con PRUEBA B, ajuste 1 y resultado 3. El uso de la cuenta propietaria sólo prueba el transporte con dos perfiles ficticios; **no prueba autenticación independiente de dos alumnos**.
5. En la sesión Vevox 145-137-606 crear una pregunta nueva de texto para v02, conservando la pregunta y las respuestas v01. Recibir el recibo de cada paquete con el mismo nombre ficticio. Para no cambiar la identidad de un perfil existente, usar navegadores/perfiles separados. Cerrar sólo esa pregunta y exportar su Excel.
6. Descargar los dos JSON originales guardados por el receptor (tienen `{acuse, paquete}`), conservar el Excel y ejecutar el consolidado local con el tercer argumento, el reporte Vevox. Revisar que ambos registros indiquen `coincide`, preserven código y respuestas, tengan folios distintos y conserven su fecha del servidor.
7. Reflejar el cotejo en `Entregas!K:L` (estado y nombre Vevox) para las filas verificadas. La función `consolidarDocente` del proyecto genera una instantánea JSON nueva en Drive sin alterar los originales. Sólo se ejecuta desde el editor del propietario, nunca desde un endpoint público. Comprobar el consolidado guardado antes de marcar la prueba como completa.
8. Conservar un informe de los resultados remotos aquí; no reemplazar este registro de pruebas locales con una afirmación retrospectiva de éxito.

Ejemplo de consolidación con reporte:

```powershell
python consolidar-entregas.py carpeta-descargada consolidado-revisado.json reporte-vevox-v02.xlsx
```

## Decisiones pendientes para alumnos

Definir acceso del receptor con las cuentas disponibles, verificar autenticación institucional si se requiere, abrir las identidades del padrón, validar límites y política de reentrega, y migrar todas las preguntas. No se han concedido permisos a alumnos ni a colaboradores, publicado carpetas, instalado activadores o enviado invitaciones. Para el ensayo basta la cuenta propietaria; la aplicación real requiere otro piloto con cuentas estudiantiles y la red del aula.

Fuentes técnicas: [Apps Script Web Apps](https://developers.google.com/apps-script/guides/web), [creación de archivos en carpetas](https://developers.google.com/apps-script/reference/drive/folder) y [puente reactivo R–OJS](https://r-wasm.github.io/quarto-live/interactive/reactivity.html).
