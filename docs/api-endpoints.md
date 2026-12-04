# Mini Súper: inventario de endpoints

## URL base y destino de las solicitudes

React configura la URL base con `VITE_API_URL`. El archivo
`mi-aplicacion/.env.example` establece el valor local `http://localhost:8000`.
Si la variable no está definida, `mi-aplicacion/src/utils/api.js` construye la
base usando el protocolo y hostname del frontend, con el puerto `8000`.

El cliente concatena esa base con la ruta solicitada: por ejemplo,
`http://localhost:8000` + `/api/products` =
`http://localhost:8000/api/products`. Laravel agrega el prefijo `/api` a las
rutas declaradas en `backend/routes/api.php`.

No hay una dirección de producción configurada en los archivos versionados del
proyecto. En producción, `VITE_API_URL` debe apuntar al servidor real de la
API; no se documenta un dominio porque no hay uno configurado.

`GET` consulta información y no envía un cuerpo. `POST` envía datos al backend
cuando la operación requiere un cuerpo, o ejecuta una acción como cerrar
sesión. También se documentan `PUT`, `PATCH` y `DELETE`, porque Laravel y React
ya los usan para actualizar o eliminar recursos. No se cambiaron rutas ni
métodos funcionales.

## Endpoints de la API

Las URLs completas de esta tabla usan el entorno local configurado. Los
parámetros entre llaves representan identificadores o valores que se sustituyen
al hacer la solicitud. Laravel también acepta `HEAD` para las rutas `GET`; la
aplicación y Postman envían `GET`.

### Autenticación y recuperación de contraseña

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| POST | `/api/register` | `http://localhost:8000/api/register` | Envía `nombre`, `correo`, `password`, `password_confirmation` y `account_type` (`employee` o `administrator`); para Administrador también requiere `admin_registration_code`. |
| POST | `/api/login` | `http://localhost:8000/api/login` | Envía correo, contraseña y la opción `remember` para iniciar sesión. |
| POST | `/api/password/forgot` | `http://localhost:8000/api/password/forgot` | Envía el correo para solicitar un enlace de recuperación de contraseña. |
| POST | `/api/password/reset` | `http://localhost:8000/api/password/reset` | Envía correo, token y nueva contraseña para restablecerla. |

### Sesión, perfil y preferencias

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| POST | `/api/logout` | `http://localhost:8000/api/logout` | Envía la acción para cerrar la sesión autenticada. |
| GET | `/api/user` | `http://localhost:8000/api/user` | Consulta los datos de la cuenta autenticada. |
| PATCH | `/api/profile` | `http://localhost:8000/api/profile` | Envía el nombre actualizado del usuario autenticado. |
| PATCH | `/api/profile/password` | `http://localhost:8000/api/profile/password` | Envía la contraseña actual y la nueva contraseña para cambiarla. |
| PATCH | `/api/profile/preferences` | `http://localhost:8000/api/profile/preferences` | Envía preferencias de apariencia y encuadre de la fotografía como JSON. |
| POST | `/api/profile/preferences` | `http://localhost:8000/api/profile/preferences` | Envía una fotografía y preferencias opcionales como `multipart/form-data`. |
| DELETE | `/api/profile/photo` | `http://localhost:8000/api/profile/photo` | Envía la acción para eliminar la fotografía de perfil. |

### Dashboard

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/dashboard` | `http://localhost:8000/api/dashboard` | Consulta los indicadores del dashboard, como inventario y ventas del día. |

### Productos y categorías

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/products` | `http://localhost:8000/api/products` | Consulta productos activos; acepta `search` como parámetro opcional de búsqueda. |
| POST | `/api/products` | `http://localhost:8000/api/products` | Envía nombre, categoría, precio y existencias iniciales para registrar un producto. |
| PUT | `/api/products/{product}` | `http://localhost:8000/api/products/{product}` | Envía los datos actualizados de un producto identificado por su ID. |
| DELETE | `/api/products/{product}` | `http://localhost:8000/api/products/{product}` | Envía la acción para eliminar el producto identificado por su ID, si las reglas lo permiten. |
| GET | `/api/categories` | `http://localhost:8000/api/categories` | Consulta las categorías registradas. |
| POST | `/api/categories` | `http://localhost:8000/api/categories` | Envía nombre y descripción opcional para registrar una categoría. |
| PUT | `/api/categories/{category}` | `http://localhost:8000/api/categories/{category}` | Envía los datos actualizados de una categoría identificada por su ID. |
| DELETE | `/api/categories/{category}` | `http://localhost:8000/api/categories/{category}` | Envía la acción para eliminar la categoría identificada por su ID, si no tiene productos asociados. |

### Inventario y movimientos

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/inventory` | `http://localhost:8000/api/inventory` | Consulta las existencias y el estado de inventario de los productos. |
| GET | `/api/inventory/movements` | `http://localhost:8000/api/inventory/movements` | Consulta movimientos de inventario; acepta paginación con `page` y `perPage`. |
| POST | `/api/inventory/movements` | `http://localhost:8000/api/inventory/movements` | Envía el producto, tipo, cantidad, motivo y fecha para registrar un movimiento. |

### Ventas y reportes

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/sales` | `http://localhost:8000/api/sales` | Consulta las ventas disponibles para el usuario autenticado y sus artículos. |
| POST | `/api/sales` | `http://localhost:8000/api/sales` | Envía los artículos, cantidades y datos de pago para registrar una venta. |
| GET | `/api/sales/{sale}` | `http://localhost:8000/api/sales/{sale}` | Consulta una venta y sus artículos por ID. |
| GET | `/api/reports/sales` | `http://localhost:8000/api/reports/sales` | Consulta el reporte de ventas para `start_date` y `end_date`. |

### Configuración de la tienda

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/store-settings` | `http://localhost:8000/api/store-settings` | Consulta la configuración de la tienda. |
| POST | `/api/store-settings` | `http://localhost:8000/api/store-settings` | Envía la configuración de la tienda y, opcionalmente, su logotipo como `multipart/form-data`. |
| POST | `/api/store-settings/reverse-geocode` | `http://localhost:8000/api/store-settings/reverse-geocode` | Envía latitud y longitud para consultar la dirección correspondiente. |

### Usuarios, roles y empleados

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/api/users/count` | `http://localhost:8000/api/users/count` | Consulta el total de cuentas; disponible para Administradores. |
| GET | `/api/admin/roles` | `http://localhost:8000/api/admin/roles` | Consulta los roles disponibles para asignar. |
| GET | `/api/admin/users` | `http://localhost:8000/api/admin/users` | Consulta las cuentas de usuario administrables. |
| POST | `/api/admin/users` | `http://localhost:8000/api/admin/users` | Envía datos de cuenta, contraseña y rol para crear un usuario. |
| PATCH | `/api/admin/users/{user}` | `http://localhost:8000/api/admin/users/{user}` | Envía los campos permitidos para actualizar un usuario identificado por ID. |
| GET | `/api/admin/employees` | `http://localhost:8000/api/admin/employees` | Consulta empleados Cajero; acepta `search` como parámetro opcional. |
| POST | `/api/admin/employees` | `http://localhost:8000/api/admin/employees` | Envía los datos de acceso para registrar un empleado Cajero. |
| GET | `/api/admin/employees/{user}` | `http://localhost:8000/api/admin/employees/{user}` | Consulta un empleado Cajero por ID. |
| PATCH | `/api/admin/employees/{user}` | `http://localhost:8000/api/admin/employees/{user}` | Envía los campos permitidos para actualizar un empleado identificado por ID. |
| POST | `/api/admin/employees/{user}/password` | `http://localhost:8000/api/admin/employees/{user}/password` | Envía una nueva contraseña para restablecer la de un empleado. |

## Preparación CSRF de Sanctum

Esta ruta auxiliar no está declarada en `routes/api.php`, pero React y Postman
la usan para preparar la sesión segura antes de las solicitudes que modifican
datos.

| Método HTTP | Endpoint | URL de destino | Descripción |
|---|---|---|---|
| GET | `/sanctum/csrf-cookie` | `http://localhost:8000/sanctum/csrf-cookie` | Solicita las cookies CSRF de Sanctum para preparar las siguientes solicitudes. |

## React y Postman

- React usa `VITE_API_URL` como base y construye cada URL al concatenarla con la
  ruta, por ejemplo `${API_BASE_URL}/api/sales`.
- Las solicitudes del cliente usan cookies de sesión (`credentials: include`).
  Antes de una solicitud distinta de `GET`, `HEAD` u `OPTIONS`, React solicita
  la cookie CSRF y envía `X-XSRF-TOKEN`. No utiliza autenticación Bearer.
- La colección `postman/Mini-Super.postman_collection.json` y el entorno
  `postman/Mini-Super.local.postman_environment.json` usan `baseUrl =
  http://localhost:8000` y `frontendOrigin = http://localhost:5173`. La
  colección alternativa `MiniSuper_API` y su entorno también están disponibles
  con las mismas direcciones locales.
- Las colecciones agregan `Accept: application/json`, el origen de Vite y el
  token `X-XSRF-TOKEN` para solicitudes mutables. En JSON envían
  `Content-Type: application/json`; en formularios de foto y logotipo dejan que
  Postman genere el boundary de `multipart/form-data`. Postman conserva las
  cookies de sesión en su cookie jar.
- Se encontraron 40 rutas bajo `/api`; todas están incluidas en React o en las
  colecciones de Postman. `GET /api/users/count` tiene una función cliente,
  pero no se encontró un consumidor que la invoque en la interfaz; `GET
  /api/sales/{sale}` tampoco tiene consumidor frontend. Las colecciones incluyen
  ambas rutas.
- La comparación de método y ruta no encontró discrepancias entre Laravel y
  ninguna de las dos colecciones Postman. No se modificaron sus solicitudes.

Las solicitudes `GET` consultan información; las solicitudes `POST` envían los
datos necesarios para las operaciones descritas arriba. Las rutas que usan
`PUT`, `PATCH` o `DELETE` conservan el método declarado en Laravel.
