# Plan de pruebas · Novatech RRHH

## Alcance
Planilla, empleados, asistencia, permisos, gastos, contratos, departamentos, evaluaciones, inicio de sesión y control de acceso.

## Cómo correrlas
```bash
npm test              # pruebas automatizadas
npm run test:coverage # con cobertura
npm run typecheck     # revisión de tipos
```
No necesitan base de datos: Prisma se simula.

## Pruebas automatizadas
| Área | Qué se comprueba |
|---|---|
| Planilla | AFP, RC-IVA, líquido y detalle que cuadran, periodo, errores |
| Empleados | Búsqueda, código correlativo, duplicados, baja sin borrar |
| Asistencia y permisos | Un registro por día, filtro por fecha, fecha de aprobación |
| Gastos y contratos | Tipos de datos, campos que no se pueden alterar |
| Departamentos y evaluaciones | Duplicados, valores opcionales |
| Acceso | Usuarios desactivados, rutas protegidas, límite de intentos |

## Plan, casos y errores reportados
El plan de pruebas, los casos con su resultado y los errores encontrados (con pasos para reproducirlos) están en la página del proyecto:
https://porfolio-dev-amber.vercel.app/proyectos/novatech-rrhh/#qa

## Todavía sin cubrir
Pruebas de interfaz de extremo a extremo y de componentes.
