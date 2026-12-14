# BORRADOR DIDACTICO: contiene una comprobacion incompleta intencional.
# Ejecutar desde una copia local de materiales/.
# No modificar los CSV. Conservar este script antes de preparar otra version.
version <- "v01"
validar_id <- FALSE

comprobar <- function(ruta) {
  datos <- read.csv(ruta, stringsAsFactors = FALSE)
  conteos <- table(factor(datos$tratamiento, levels = c("sin", "con")))
  medias <- tapply(datos$longitud_media_cm, datos$tratamiento, mean)
  filas_ok <- nrow(datos) == 12L
  grupos_ok <- all(datos$tratamiento %in% c("sin", "con")) && all(conteos == 6L)
  id_ok <- if (validar_id) {
    !anyNA(datos$maceta) && all(nzchar(datos$maceta)) && !anyDuplicated(datos$maceta)
  } else {
    NA
  }
  aceptada <- filas_ok && grupos_ok && (!validar_id || isTRUE(id_ok))
  data.frame(
    version = version, archivo = ruta, validar_id = validar_id,
    filas_ok = filas_ok, grupos_ok = grupos_ok, id_ok = id_ok,
    aceptada_por_estas_comprobaciones = aceptada,
    diferencia_con_menos_sin_cm = unname(medias["con"] - medias["sin"]),
    stringsAsFactors = FALSE
  )
}

if (!grepl("^[A-Za-z0-9_-]+$", version)) stop("Usar una etiqueta de version simple.")
dir.create("trabajo", showWarnings = FALSE)
salida <- file.path("trabajo", paste0("revision-", version, ".csv"))
if (file.exists(salida)) stop("La salida ya existe. Conservarla y usar otra etiqueta de version.")
resultado <- rbind(comprobar("datos/macetas.csv"), comprobar("datos/macetas-error-id.csv"))
print(resultado, row.names = FALSE)
write.csv(resultado, salida, row.names = FALSE, fileEncoding = "UTF-8")
cat("Salida guardada en:", salida, "\n")
cat("Revisar la columna validar_id: aceptar no equivale a comprobar todo.\n")
