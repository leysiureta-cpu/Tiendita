# Mini Súper API — documentación para Postman

Para consultar la matriz completa en formato **Método HTTP, Endpoint, URL de
destino y Descripción**, incluida la configuración local y la disponibilidad
de producción, revisa [api-endpoints.md](./api-endpoints.md).

## Alcance

Esta guía se basa en las 40 rutas declaradas en `backend/routes/api.php`, los
controladores, validaciones, middleware, modelos y migraciones actuales.
`bootstrap/app.php` agrega el prefijo `/api` y configura Sanctum.

Las URLs completas de las tablas usan el entorno local `http://localhost:8000`.
En Postman se construyen como `{{base_url}}/api/...`. Laravel también acepta
`HEAD` en sus rutas `GET`; la colección utiliza `GET`.

La aplicación usa **sesión de Laravel Sanctum con cookies y protección CSRF**,
no tokens Bearer. Postman conserva automáticamente `laravel_session` y
`XSRF-TOKEN` en su cookie jar. La colección almacena el valor decodificado de
la cookie XSRF en `{{csrf_token}}` y lo envía en `X-XSRF-TOKEN` para solicitudes
mutables. No envíes `Authorization: Bearer`.

## Importar y comenzar

1. Inicia Laravel desde `backend/` (normalmente `php artisan serve`, en el
   puerto 8000) y confirma que la base de datos configurada en `backend/.env`
   está disponible.
2. En Postman importa `postman/MiniSuper_API.postman_collection.json` y
   `postman/MiniSuper_Environment.postman_environment.json`.
3. Selecciona el entorno **Mini Súper - Local**. Revisa `base_url` y
   `frontend_origin` si tus puertos difieren. Completa `email` y `password`
   con una cuenta de prueba existente.
4. Ejecuta **Autenticación > Preparar CSRF**. La solicitud a
   `GET {{base_url}}/sanctum/csrf-cookie` guarda `csrf_token` y la cookie de
   sesión en Postman.
5. Ejecuta **Autenticación > Iniciar sesión**. Mantén el mismo entorno, host y
   cookie jar para el resto de solicitudes. Las rutas administrativas requieren
   una cuenta Administrador activa.
6. Para cerrar la sesión, ejecuta **Perfil y preferencias > Cerrar sesión**.

Los valores de ejemplo no son credenciales reales. Sustituye IDs, correo,
contraseñas y fechas por datos válidos de tu entorno. Las operaciones de
escritura/eliminación pueden modificar información: pruébalas únicamente con
datos de prueba. No se ejecutaron solicitudes mutables durante esta
documentación.

## Headers

La colección establece `Accept: application/json` y `Origin:
http://localhost:5173`, origen que figura entre los dominios stateful de Sanctum.
Para operaciones JSON utiliza `Content-Type: application/json`. En las
solicitudes `multipart/form-data` de foto y logotipo, deja que Postman construya
el boundary; no fijes manualmente ese header. Todas las solicitudes POST,
PUT, PATCH y DELETE llevan `X-XSRF-TOKEN` después de preparar CSRF.

## Autenticación

| Método | URL local | Funcionamiento, entrada y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| POST | `http://localhost:8000/api/register` | JSON: `nombre`, `correo`, `password`, `password_confirmation`, `account_type` (`employee` o `administrator`). Para administrador agrega `admin_registration_code`. Devuelve `201 {"user":{...}}`. | `AuthController::register` | Público. Registro normal crea Cajero; Administrador solo si el código servidor está configurado y coincide. Límite 5/min. |
| POST | `http://localhost:8000/api/login` | JSON: `correo`, `password`, `remember` opcional booleano. Crea sesión y devuelve `{"user":{...}}`; credenciales inválidas: `401`. | `AuthController::login` | Público; cuenta activa. Límite 6/min. |

Ejemplo de registro de Cajero:

```json
{
  "nombre": "Ana López",
  "correo": "ana@example.com",
  "password": "PruebaSegura1!",
  "password_confirmation": "PruebaSegura1!",
  "account_type": "employee"
}
```

Respuesta representativa de registro/login:

```json
{
  "user": {
    "id": 12,
    "username": "Ana López",
    "email": "ana@example.com",
    "role": "cashier",
    "roleName": "Cajero",
    "active": true,
    "registeredAt": "2026-01-15T10:00:00.000000Z",
    "preferences": null
  }
}
```

## Recuperación de contraseña

| Método | URL local | Funcionamiento, entrada y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| POST | `http://localhost:8000/api/password/forgot` | JSON `{"correo":"ana@example.com"}`. Devuelve un mensaje genérico, exista o no la cuenta; error del transporte de correo: `503`. | `PasswordResetController::sendLink` | Público. Límite 5/min. Requiere mail saliente configurado para entregar el enlace. |
| POST | `http://localhost:8000/api/password/reset` | JSON `correo`, `token`, `password`, `password_confirmation`. Devuelve `{"message":"La contraseña se cambió correctamente."}`; token inválido/vencido: `422`. | `PasswordResetController::reset` | Público; requiere token vigente. Contraseña mínima 8 caracteres con mayúscula, minúscula, número y símbolo. Límite 5/min. |

El enlace se envía al frontend. El token no se obtiene de la respuesta de
`password/forgot`; para probar, solicita el correo y utiliza el enlace recibido.
La colección tiene `reset_token` para pegar el token manualmente.

## Perfil y preferencias

Todas estas operaciones requieren cookie de sesión Sanctum y cuenta activa.
Administrador y Cajero pueden usarlas; cada persona modifica solo su propia
cuenta.

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| POST | `http://localhost:8000/api/logout` | Invalida sesión y regenera CSRF. Respuesta `200 []`. | `AuthController::logout` | Administrador o Cajero autenticado. |
| GET | `http://localhost:8000/api/user` | Devuelve usuario de sesión: `{"user":{"id":12,"username":"Ana López","email":"ana@example.com","role":"cashier","roleName":"Cajero","active":true,"registeredAt":"...","preferences":null}}`. | `AuthController::user` | Administrador o Cajero autenticado. |
| PATCH | `http://localhost:8000/api/profile` | JSON `{"username":"Nuevo nombre"}`. Respuesta `{"user":{...}}`; `user_id` está prohibido. | `AuthController::updateProfile` | Administrador o Cajero autenticado. |
| PATCH | `http://localhost:8000/api/profile/password` | JSON `current_password`, `password`, `password_confirmation`. Valida contraseña actual, mínimo 8 y que la nueva sea distinta. Devuelve `{"message":"La contraseña se cambió correctamente."}`. | `AuthController::changePassword` | Administrador o Cajero autenticado. |
| PATCH | `http://localhost:8000/api/profile/preferences` | JSON parcial: `theme` (`light`, `dark`, `system`), `palette` (`red`, `blue`, `purple`, `green`, `pink`, `orange`, `gray`, `turquoise`, `yellow`), `photoCrop` (`x`, `y`, `zoom`). Respuesta `{"preferences":{"theme":"dark","palette":"blue","profilePhoto":null,"photoCrop":{"x":0,"y":0,"zoom":1}}}`. | `AuthController::updatePreferences` | Administrador o Cajero autenticado. |
| POST | `http://localhost:8000/api/profile/preferences` | `multipart/form-data`: `photo` requerido si se sube (JPEG/PNG/WebP, máximo 256 KB); `theme`, `palette` y `photoCrop` JSON son opcionales. Devuelve `{"preferences":{...}}`. | `AuthController::updatePreferences` | Administrador o Cajero autenticado. |
| DELETE | `http://localhost:8000/api/profile/photo` | Quita foto y recorte; respuesta `{"preferences":{"theme":"light","palette":"red","profilePhoto":null,"photoCrop":null}}`. | `AuthController::deleteProfilePhoto` | Administrador o Cajero autenticado. |

Ejemplo JSON para `PATCH /api/profile/preferences`:

```json
{
  "theme": "dark",
  "palette": "blue",
  "photoCrop": { "x": 0, "y": 0, "zoom": 1.4 }
}
```

## Usuarios y empleados

Estas rutas requieren sesión Sanctum, cuenta activa y rol Administrador.
Empleados son usuarios que tienen el rol Cajero.

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/users/count` | Devuelve `{"count":12}`. | `AuthController::userCount` | Administrador. |
| GET | `http://localhost:8000/api/admin/roles` | Devuelve `{"data":[{"id":1,"nombre":"Administrador","descripcion":"..."}]}`. | `AdminUserController::roles` | Administrador. |
| GET | `http://localhost:8000/api/admin/users` | Lista `data` con `id`, `name`, `email`, `roleId`, `roleName`, `active`. | `AdminUserController::index` | Administrador. |
| POST | `http://localhost:8000/api/admin/users` | JSON: `name`, `email`, `password`, `password_confirmation`, `roleId` existente y `active` boolean opcional. Devuelve `201 {"data":{"id":12,"name":"Ana López","email":"ana@example.com","roleId":2,"roleName":"Cajero","active":true}}`. | `AdminUserController::store` | Administrador. |
| PATCH | `http://localhost:8000/api/admin/users/{user}` | JSON parcial `name`, `email`, `password`/`password_confirmation`, `roleId`, `active`. Respuesta `{"data":{...}}`. Protege contra desactivar/degradar al último administrador activo y contra cambios de rol/desactivación propios. | `AdminUserController::update` | Administrador. |
| GET | `http://localhost:8000/api/admin/employees?search=Ana` | `search` opcional filtra por nombre o correo. Devuelve `{"data":[{"id":12,"name":"Ana López","email":"ana@example.com","roleName":"Cajero","active":true,"registeredAt":"..."}]}`. | `AdminUserController::employees` | Administrador. |
| POST | `http://localhost:8000/api/admin/employees` | JSON: `name`, `email`, `password`, `password_confirmation`. Crea usuario con rol Cajero. Devuelve `201 {"data":{...}}`. | `AdminUserController::storeEmployee` | Administrador. |
| GET | `http://localhost:8000/api/admin/employees/{user}` | Devuelve `{"data":{...empleado}}`; usuario sin rol Cajero: `404`. | `AdminUserController::showEmployee` | Administrador. |
| PATCH | `http://localhost:8000/api/admin/employees/{user}` | JSON parcial `name`, `email`, `active`. No permite cambiar rol ni contraseña. Devuelve `{"data":{...empleado}}`. | `AdminUserController::updateEmployee` | Administrador. |
| POST | `http://localhost:8000/api/admin/employees/{user}/password` | JSON `password`, `password_confirmation`. Devuelve `{"message":"La contraseña del empleado se restableció correctamente."}`. | `AdminUserController::resetEmployeePassword` | Administrador. |

## Productos

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/products?search=leche` | `search` opcional busca nombre o ID; lista solo productos activos. Respuesta `{"data":[{"id":1,"name":"Leche","category":"Lácteos","categoryId":2,"price":25.5,"stock":10}]}`. | `CatalogController::products` | Administrador o Cajero. |
| POST | `http://localhost:8000/api/products` | JSON `name`, `categoryId`, `price` (>0, máximo 2 decimales) y `stock` (entero ≥0). Devuelve `201 {"data":{...producto}}`; stock inicial mayor que cero registra movimiento. | `CatalogController::storeProduct` | Administrador. |
| PUT | `http://localhost:8000/api/products/{product}` | Recibe los mismos campos que POST; ajustes de stock quedan registrados como movimiento. Devuelve `{"data":{...producto}}`. | `CatalogController::updateProduct` | Administrador. |
| DELETE | `http://localhost:8000/api/products/{product}` | `204` sin contenido al eliminar. `409` si el producto tiene movimientos o detalles de venta. | `CatalogController::deleteProduct` | Administrador. |

Ejemplo de alta/edición:

```json
{
  "name": "Leche entera",
  "categoryId": 2,
  "price": 25.5,
  "stock": 10
}
```

## Categorías

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/categories` | Lista categorías: `{"data":[{"id":2,"name":"Lácteos","description":"Refrigerados"}]}`. | `CatalogController::categories` | Administrador o Cajero. |
| POST | `http://localhost:8000/api/categories` | JSON `name` único y `description` opcional (máximo 5000 caracteres). Devuelve `201 {"data":{"id":2,"name":"Lácteos","description":"Refrigerados"}}`. | `CatalogController::storeCategory` | Administrador. |
| PUT | `http://localhost:8000/api/categories/{category}` | JSON `name` y `description` opcional. Devuelve `{"data":{...categoría}}`. | `CatalogController::updateCategory` | Administrador. |
| DELETE | `http://localhost:8000/api/categories/{category}` | `204` sin contenido; `409` si todavía contiene productos. | `CatalogController::deleteCategory` | Administrador. |

## Inventario

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/inventory` | Devuelve `data` con productos, incluyendo `active` e `inventoryStatus` (`out`, `low` o `sufficient`). | `InventoryController::index` | Administrador o Cajero. |
| GET | `http://localhost:8000/api/inventory/movements?page=1&perPage=15` | `page` opcional; `perPage` entero 1–100, default 15. Devuelve `data` y `meta: {currentPage,lastPage,total}`. | `InventoryController::movements` | Administrador. |
| POST | `http://localhost:8000/api/inventory/movements` | JSON `operationId` UUID, `productId`, `type` (`entrada`/`salida`), `quantity` ≥1, `reason`, `movementAt`. Devuelve `201 {"data":{"id":1,"productId":1,"type":"entrada","quantity":5,"previousStock":4,"newStock":9,...}}`. Reintento idéntico es idempotente; UUID reutilizado con otros datos da `409`. | `InventoryController::storeMovement` | Administrador. |

Ejemplo:

```json
{
  "operationId": "{{$guid}}",
  "productId": 1,
  "type": "entrada",
  "quantity": 5,
  "reason": "Reposición",
  "movementAt": "2026-11-30T10:30:00-07:00"
}
```

## Ventas

La lista del Cajero solo contiene sus ventas; Administrador puede consultar
todas. Los detalles no tienen endpoints CRUD separados: se devuelven como
`items` dentro de cada venta.

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/sales` | Devuelve `{"data":[{...,"items":[{"productId":1,"productName":"Leche","quantity":2,"unitPrice":25.5,"subtotal":51,"lineTotal":51}]}]}`. | `SalesController::index` | Administrador (todas) o Cajero (propias). |
| POST | `http://localhost:8000/api/sales` | JSON: `operationId` UUID; `items` no vacío con `productId`, `quantity`; `discount` opcional; `paymentMethod` (`efectivo`, `tarjeta`, `transferencia`); para efectivo `amountReceived`; para tarjeta/transferencia `paymentConfirmed:true`. Devuelve `201 {"data":{...venta}}`. Stock/venta/movimientos se guardan en transacción. | `SalesController::store` | Administrador o Cajero. |
| GET | `http://localhost:8000/api/sales/{sale}` | Devuelve `{"data":{...venta,"items":[...]}}`. | `SalesController::show` | Administrador; Cajero solo su venta. Otra venta: `403`. |

Ejemplo de pago en efectivo:

```json
{
  "operationId": "{{$guid}}",
  "items": [{ "productId": 1, "quantity": 2 }],
  "discount": 0,
  "paymentMethod": "efectivo",
  "amountReceived": 60
}
```

Tarjeta y transferencia no se procesan con una pasarela: el backend requiere
confirmar que el pago fue recibido. Si el mismo usuario repite `operationId`,
se devuelve la venta existente; si ya pertenece a otro usuario, responde `409`.

## Reportes

| Método | URL local | Funcionamiento, parámetros y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/reports/sales?start_date=2026-11-01&end_date=2026-11-30` | Requiere fechas `YYYY-MM-DD`; `end_date` no puede preceder a `start_date`. Devuelve `summary` con `rows`, `categories`, `dailySales`, `hourlySales`, `paymentMethods`, `units`, `revenue`, `sales`, `averageTicket`, `incompleteSales`. `hourlySales` solo se llena para un día. | `ReportController::sales` | Administrador. |

## Configuración de la tienda

| Método | URL local | Funcionamiento, parámetros/body y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/store-settings` | Devuelve `{"data":{"storeName":"Mini Súper","address":null,"phone":null,"email":null,"latitude":null,"longitude":null,"logoUrl":null,"ticketMessage":null}}`. | `StoreSettingsController::show` | Administrador o Cajero. |
| POST | `http://localhost:8000/api/store-settings` | `multipart/form-data`: `storeName` requerido; `address`, `phone`, `email`, `ticketMessage`, `latitude`/`longitude` opcionales (coordenadas juntas), `logo` opcional JPEG/PNG/WebP hasta 2 MB. Respuesta `{"data":{...configuración}}`. | `StoreSettingsController::update` | Administrador. |
| POST | `http://localhost:8000/api/store-settings/reverse-geocode` | JSON `latitude` (-90..90), `longitude` (-180..180). Devuelve `{"data":{"found":true,"address":"...","components":{...}}}`; servicio no disponible: `503`. Límite 10/min. | `StoreSettingsController::reverseGeocode` | Administrador. |

## Dashboard

| Método | URL local | Funcionamiento y respuesta esperada | Controlador | Acceso |
|---|---|---|---|---|
| GET | `http://localhost:8000/api/dashboard` | Devuelve `products`, `inventory`, `salesToday`, `revenueToday`, `bestSellers`; agrega `userCount` solo para Administrador. Las métricas de ventas del Cajero se limitan a sus propias ventas. | `DashboardController::__invoke` | Administrador o Cajero. |

## Modelos y relaciones MySQL

- `roles` 1:N `usuarios` por `usuarios.rol_id`.
- `usuarios` 1:N `ventas` por `ventas.usuario_id`, y 1:N
  `movimientos_inventario` por `usuario_id`.
- `categorias` 1:N `productos` por `productos.categoria_id`.
- `productos` 1:N `detalle_ventas` y 1:N `movimientos_inventario`.
- `ventas` 1:N `detalle_ventas`; también puede tener movimientos de inventario
  asociados por `movimientos_inventario.venta_id`.
- `detalle_ventas` relaciona venta y producto e incluye cantidad, precio
  unitario y subtotal.
- Los borrados de roles, usuarios, categorías, productos, ventas y detalles
  tienen restricciones de clave foránea (`restrictOnDelete`). Los controladores
  impiden borrar categorías con productos y productos con historial.
- `ventas.operation_id` y `movimientos_inventario.operation_id` son UUID únicos;
  la segunda tabla también impone unicidad de `venta_id` + `producto_id`.
- `configuracion_tienda` es una configuración de registro único (ID 1), sin
  relación Eloquent con otra tabla. `password_reset_tokens` usa correo como
  clave, y `User` adapta el correo `correo` al Password Broker de Laravel.

## Middleware, errores y estado de integración

- Las rutas de `routes/api.php` pasan por `api`. Registro, login y recuperación
  son públicas con sus límites indicados. Las demás usan `auth:sanctum` y
  `active`; una cuenta inactiva termina con respuesta `401` y sesión invalidada.
- Las operaciones administrativas añaden `role:Administrador`. La lectura de
  ventas aplica además autorización en el controlador: un Cajero no puede ver
  ventas ajenas aunque esté autenticado.
- Respuestas de error comunes: `401` sin sesión/cuenta inactiva, `403` por rol
  o venta ajena, `404` recurso inexistente, `409` conflicto de borrado o
  idempotencia, `422` validación/reglas de negocio, `429` límite excedido,
  `503` correo/geocodificación no disponible.
- No se encontraron rutas de API sin método controlador. `PATCH` y `POST
  /api/profile/preferences` comparten URL de manera intencional: JSON y carga
  multipart, respectivamente. No hay duplicados exactos de método + URL.
- No encontramos solicitudes frontend sin ruta correspondiente. No se consume
  en el frontend `GET /api/sales/{sale}`. `GET /api/users/count` existe, pero
  solo tiene una función cliente declarada, sin llamadas a esa función.
- No hay endpoint independiente para CRUD de detalles de venta. Las secciones
  Clientes, Proveedores, Compras y Caja siguen sin rutas en este backend.
- `GET /api/admin/roles` y la gestión de usuarios usan la tabla `roles`/
  `usuarios`; empleados son usuarios Cajero, no un modelo/tablas separados.

## Rutas auxiliares que no son endpoints de negocio

No forman parte de la colección de 40 rutas de `routes/api.php`:

| Método | URL local | Origen |
|---|---|---|
| GET | `http://localhost:8000/` | Vista declarada en `routes/web.php`. |
| GET | `http://localhost:8000/sanctum/csrf-cookie` | Endpoint de Sanctum incluido en la colección solo para preparar la sesión. |
| GET | `http://localhost:8000/storage/{path}` | Ruta de archivos públicos de Laravel. |
| PUT | `http://localhost:8000/storage/{path}` | Ruta del filesystem de Laravel. |
| GET | `http://localhost:8000/up` | Health check configurado en `bootstrap/app.php`. |
| POST | `http://localhost:8000/_boost/browser-logs` | Ruta local de soporte de Laravel Boost; no es API de Mini Súper. |

## Archivos de implementación

- Rutas API: `backend/routes/api.php`.
- Rutas web: `backend/routes/web.php`.
- Registro de rutas, aliases de middleware, Sanctum stateful y health check:
  `backend/bootstrap/app.php`.
- Controladores: `backend/app/Http/Controllers/`.
- Modelos: `backend/app/Models/`.
- Middleware de cuenta activa y roles: `backend/app/Http/Middleware/`.
- Servicios: `backend/app/Services/`.
- Esquema/relaciones: `backend/database/migrations/`.
- Cliente HTTP del frontend: `mi-aplicacion/src/utils/api.js`.

La verificación de rutas se hace con `php artisan route:list`; no se ejecutan
migraciones desde esta guía ni se asume que un ejemplo de Postman haya sido
ejecutado sobre datos reales.
