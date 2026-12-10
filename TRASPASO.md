# Traspaso — App Estrategia Financiera de Erianny (estado a 10.12.2026)

## Archivos vigentes (subir a GitHub Pages y a Apps Script)
- `index.html` — app (una sola página, JS vanilla, Chart.js 4.4.1 desde cdnjs). Pestañas: Resumen, Gastos, Flujo, Metas, Historial, Altersvorsorge (id interno `sparplan`), Cuentas.
- `Code.gs` — GAS v21 + arreglo del Fondo Familiar. Solo lectura (doGet). Para redesplegar sin cambiar la URL: Implementar → Gestionar implementaciones → Editar → Nueva versión.
- `mi_parte_gastos_compartidos.xlsx` — su parte de gastos compartidos (Nov completo, Dic parcial).

## IDs
- Sheet Estrategia: 1KZMGgNZ7rOW_3ZjaRP3p3BrTbR-I-tZb0SoPj0rwwWM
- Sheet Gastos: 1-FT01OlP0THXdU7Yj3iZ1d3fVi2zXu0zOV8fNAq8lg4 (pestañas por mes: "Octubre 2026", "Noviembre 2026"; "Diciembre" es de 2025)
- App cuentas compartidas (artifact con base de datos, colección `gastos`): 880a9f37-c4d1-4ab6-8d35-a01f87100503

## Decisiones tomadas
- Wohnung eliminada de la app y del GAS (`getEstrategia` ya no la lee). Se lleva en el registro de gastos.
- Sparplan VWCE/Trade Republic sustituido por Altersvorsorge: Stuttgarter FlexRente alpha+ (Tarif 53oG), 100€/mes (95,68 renta + 4,32 BUZ), inicio 01.12.2026, Rentenbeginn 01.10.2059, fondo iShares Core MSCI World 100%. Contrato FIRMADO. Primer cobro: diciembre 2026. Sin garantía de capital; factor de renta garantizado 25,12€/10.000€ (actual 29,37€). Escenarios de la oferta: capital/renta mensual 0% = 31.433€/116€; 2% = 43.696€/161€; 3% = 52.039€/192€; 6% = 91.117€/336€; 8% = 135.785€/501€. Total aportado 39.400€.
- Trade Republic: cuenta NO creada (bloqueo de identificación). Fondo de Abundancia está en un Jar de Wise. Aporte 150€/mes (antes 100€).
- Warmmiete real (tu parte) 586€ (hoja "Ahorro Wohnung"), no 465€.
- Sozialamt: ya no se paga; solo queda octubre pendiente de notificación (sin importe).
- Medias recientes: Fijos ~109€ (Handy 19,99 + DVG 63 + banco 3,90 + Claude 21,92); Variables ~615€ (jun–nov, sin las compras del apartamento de octubre: 2.525,40€).
- Fondo Familiar: 50€/mes desde oct 2026. El GAS ahora lee abreviaturas de mes ("Oct 2026") y cuenta solo filas con estado "ahorrado".
- Historial de pagos de Ramón quitado de la tarjeta live en Metas.

## Pendiente
1. Subir `index.html` y `Code.gs`, redesplegar GAS.
2. Seguimiento Mensual (Sheet Estrategia): rellenar oct y nov (ingresos = los dos sueldos; fijos = total de la pestaña; variables). Oct: ingresos 2.387,91; fijos 708,81; variables 3.124,20 o 598,80 sin apartamento. Nov provisional: 3.836,83 / 1.341,64 / 555,00. Esperar a que ella revise por los gastos compartidos desde noviembre.
3. Registrar el cobro de Altersvorsorge en la pestaña "Sparplan ETF" (la lee el GAS).
4. Etiquetas "1.482€" de meta del Fondo de Abundancia siguen escritas a mano en la app; la meta real viene del GAS (gasto esencial × 3/6).
5. Crear pestaña "Diciembre 2026" en el Excel de gastos y completar noviembre.
6. Idea: que la app de cuentas compartidas envíe su parte al Excel (doPost en Apps Script con clave secreta, insertar antes de la fila "Total", evitar duplicados con id, mapear categorías: Comida/Bebidas→Comida; Hogar/Limpieza/Higiene→Hogar y aseo; Otro→Extras).
7. Añadir Mamá 100€ y Fondo Familiar 50€ al gráfico de distribución si quiere reflejar todo.

## Notas
- Interpretar sus mensajes: "einpoint" = endpoint del GAS; "Codex" = `Code.gs`.
- Preferencias: español, formal, preciso, sin muletillas.
