# Caso sintetico. Ejecutar desde la copia local de materiales/.
# Una fila corresponde a una maceta, no a una hoja.
datos <- read.csv("datos/macetas.csv", stringsAsFactors = FALSE)
medias <- tapply(datos$longitud_media_cm, datos$tratamiento, mean)

cat("Archivo de entrada: datos/macetas.csv\n")
cat("Filas:", nrow(datos), "\n")
cat("Macetas por condicion:\n")
print(table(datos$tratamiento))
cat("Longitud media por condicion (cm):\n")
print(medias)
cat("Diferencia con - sin (cm):", unname(medias["con"] - medias["sin"]), "\n")
cat("Datos sinteticos: este calculo no prueba un efecto en plantas reales.\n")
