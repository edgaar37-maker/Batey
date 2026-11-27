# Borinquen

Herramienta cívica para entender quién gobierna a Puerto Rico y cómo: Senado, Cámara de Representantes, alcaldías, el organigrama del Gobierno y la historia económica y política desde 1947.

**Principio central:** ningún dato aparece sin su fuente. Cada número, voto o nombre debe poder corroborarse dentro de la aplicación.

## Estado actual

Página web estática (sin backend):

- `index.html` — diseño y lógica: hemiciclos, mapas por distrito, votaciones, organigrama y la ventana de gráficas económicas.
- `data/data.js` — datos estructurados: legisladores, alcaldes, votaciones del Senado, medidas de la Cámara, organigrama, jueces, series económicas y eventos.
- `data/i18n.js` — textos de la interfaz en español e inglés.

Para verla, abrir `index.html` en un navegador.

## Cómo se trabaja

Ver [docs/flujo-de-trabajo.md](docs/flujo-de-trabajo.md): cada cambio se hace en una rama, se revisa en una pull request y entra a `main` solo con aprobación.

## Hoja de ruta

1. **Backend y cuentas** — base de datos, tabla única de fuentes, registro por correo, roles y permisos, aprobación de datos en dos pasos, historial de cambios.
2. **Conversaciones y moderación** — hilos por ley, legislador y municipio; votos «útil» con peso por acuerdo; prioridad a comentarios con fuente reputable; reportes, bloqueo y registro público de moderación.
3. **Iniciativas ciudadanas** — del problema a la propuesta, ligadas a la entidad o los legisladores responsables, con exportación como ponencia.
4. **Notificaciones** — seguir leyes, legisladores, municipios e iniciativas.
5. **App y publicación** — empaquetado para iPhone y publicación en el App Store.

## Convenciones

- Idioma principal: español de Puerto Rico; interfaz también en inglés.
- Números con formato es-PR: punto decimal y coma de miles (`$33,581 millones`).
- Montos en millones completos, no «mil millones».
