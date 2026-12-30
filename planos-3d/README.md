# Vivienda de 180 m² en 3D

Casa de una planta de 15 × 12 m con 4 dormitorios, 2 baños, aseo, cocina, lavadero y salón comedor.

- `vivienda-180m2.html`: visor 3D, planta acotada y superficies. Se abre con doble clic.
- `plano-planta-1-50.pdf`: planta acotada para imprimir en A3 a escala 1:50 (sin ajustar a página).

## Cambiar la casa

Muros, puertas, ventanas, estancias y muebles están en `src/vivienda.js`, en metros. Después:

```sh
npm install
npm test        # comprueba superficies, solapes, giro de puertas y accesos
npm run build   # vuelve a generar el HTML
node pdf.mjs    # vuelve a generar el PDF (necesita Playwright con Chromium)
```

Es un anteproyecto orientativo: no incluye estructura ni instalaciones, ni comprueba la normativa.
