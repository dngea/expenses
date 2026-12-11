# Normas del proyecto

Monorepo con `api/` (NestJS + PostgreSQL) y `web/` (React + Vite + Tailwind). Gestor de paquetes: `pnpm`.

## Comprobaciones

Antes de dar un cambio por terminado, en el paquete que hayas tocado:

- `api/`: `pnpm typecheck` y `pnpm lint`
- `web/`: `pnpm typecheck` y `pnpm lint`

## Nombres

- Nombres completos en vez de abreviaturas, sobre todo en constantes: `MONTH_NAMES`, no `MON_NMS`; `PADDING`, no `PAD`.
- Código, nombres y comentarios en inglés.

## Comentarios

- Solo los imprescindibles: no comentes lo que se entiende leyendo el código.
- Cuando hagan falta, muy cortos (una línea) y explicando el porqué, no el qué.

## Convenciones

- Los importes llegan de la API como strings decimales (`DecimalString`): no hagas aritmética en coma flotante con ellos salvo para mostrar datos.
- Los cálculos de negocio (totales, porcentajes) se hacen en la API; el frontend solo los muestra.
- Sigue el estilo del código existente y el formato de Prettier de cada paquete.
