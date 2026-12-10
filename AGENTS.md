# Instrucciones para agentes

1. Antes de cualquier cambio, lee `TRASPASO.md` completo. Contiene las decisiones vigentes y la lista de pendientes.
2. Vocabulario de la usuaria:
   - "einpoint" = endpoint (URL de la implementación) del Google Apps Script.
   - "Codex", cuando se refiere a un archivo, = `Code.gs` (el script de Apps Script), no al agente.
3. Estado del repositorio a 10.12.2026:
   - `index.html` de este repositorio es ANTERIOR a las decisiones del traspaso: todavía muestra el Fondo de Abundancia en Trade Republic (100€/mes), el Sozialamt en el flujo y la Altersvorsorge como "por contratar". La versión vigente puede no estar subida; confirma con la usuaria antes de sobrescribir.
   - `Code.gs` (GAS v21) está en el repositorio. `mi_parte_gastos_compartidos.xlsx` aún no.
4. Incoherencias detectadas en `Code.gs` (consultar antes de corregir):
   - `ALQUILER_POST_MUDANZA = 465`, pero el traspaso fija el Warmmiete real en 586€. Afecta a las metas 3m/6m del Fondo de Abundancia.
   - `getGastos()` busca "Diciembre 2026" y, si no existe, cae en "Diciembre", que es de 2025. Mientras no se cree la pestaña "Diciembre 2026", el GAS lee datos del año pasado.
   - `getGastosMes()` sin parámetro usa `getMesActual()`, que devuelve el mes sin año ("Diciembre"); mismo problema.
5. Responde en español, formal y preciso, sin muletillas.
