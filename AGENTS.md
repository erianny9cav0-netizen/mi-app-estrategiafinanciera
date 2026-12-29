# Instrucciones para agentes

1. Antes de cualquier cambio, lee `TRASPASO.md` completo. Contiene las decisiones vigentes y la lista de pendientes.
2. Vocabulario de la usuaria:
   - "einpoint" = endpoint (URL de la implementación) del Google Apps Script.
   - "Codex", cuando se refiere a un archivo, = `Code.gs` (el script de Apps Script), no al agente.
3. Estado del repositorio a 10.12.2026:
   - `index.html` es la versión vigente (Wise Jar 150€, Altersvorsorge firmada, Fondo Familiar live). Siguen escritas a mano las etiquetas "1.482€" de la meta del Fondo de Abundancia (pendiente 4).
   - `index.html` pide una clave de acceso y la envía como parámetro `key`; `Code.gs` la comprueba en `doGet` contra la propiedad del script `APP_KEY`.
   - `Code.gs` (GAS v22) está en el repositorio: control de acceso, alquiler 586€ y pestaña "Altersvorsorge" (acepta también el nombre antiguo "Sparplan ETF"). `mi_parte_gastos_compartidos.xlsx` aún no.
4. Incoherencias detectadas en `Code.gs` (consultar antes de corregir):
   - `getGastos()` busca "Diciembre 2026" y, si no existe, cae en "Diciembre", que es de 2025. Mientras no se cree la pestaña "Diciembre 2026", el GAS lee datos del año pasado.
   - `getGastosMes()` sin parámetro usa `getMesActual()`, que devuelve el mes sin año ("Diciembre"); mismo problema.
5. Responde en español, formal y preciso, sin muletillas.
