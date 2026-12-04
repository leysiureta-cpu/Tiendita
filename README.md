# Codificación del frontend de la aplicación web

Mini Súper es una aplicación web de punto de venta para administrar productos, inventario, ventas y reportes. La interfaz incluye módulos para autenticarse y operar las funciones disponibles desde un navegador.

## Objetivo de la aplicación

> Nuestro objetivo es agilizar y mejorar el cobro de la tienda usando la página web que desarrollamos. Con este sistema evitamos que los productos se dupliquen y aseguramos cuentas exactas, logrando atender rápido y sin fallas desde cualquier navegador.

## Integrantes del equipo

- Leysi Deniss Ureta Favela
- Rosmery Espinoza Rocha
- Santos Alberto Rivera Salinas
- Melina Avigail Castro Urias

## Tecnologías y bibliotecas utilizadas

La aplicación está en `mi-aplicacion/`. Estas tecnologías y dependencias aparecen en su `package.json`:

### Aplicación

- **JavaScript (ES modules)** y **JSX**.
- **React 19** y **React DOM 19** para la interfaz.
- **React Router DOM 7** para la navegación.
- **Lucide React** para los iconos.
- **Vite 8** como servidor de desarrollo y herramienta de compilación.

### Herramientas y dependencias de desarrollo

- **@vitejs/plugin-react** para la integración de React con Vite.
- **ESLint**, **@eslint/js**, **eslint-plugin-react-hooks** y **eslint-plugin-react-refresh** para revisar el código.
- **globals** para las definiciones de entornos de ESLint.
- **@types/react** y **@types/react-dom** para definiciones de tipos; la aplicación está escrita en JavaScript/JSX.

Las versiones indicadas son las declaradas en `mi-aplicacion/package.json`; `package-lock.json` registra la resolución concreta instalada.

## Instalación y ejecución

Requisitos: Git, Node.js/npm, PHP y Composer. Laravel se encuentra en `backend/` y
React/Vite en `mi-aplicacion/`. Configura la conexión local de MySQL en
`backend/.env` sin subir credenciales al repositorio, y ejecuta la migración
aditiva pendiente con `php artisan migrate` desde `backend/`. Ejecuta también
`php artisan storage:link` para servir las fotografías de perfil.

```bash
git clone https://github.com/leysiureta-cpu/Tiendita.git
cd Tiendita/backend
composer install
php artisan serve
```

En otra terminal, inicia el frontend:

```bash
cd Tiendita/mi-aplicacion
npm install
npm run dev
```

Vite muestra en la terminal la dirección local del servidor (normalmente `http://localhost:5173`). Para compilar la aplicación o revisar la compilación localmente:

```bash
npm run build
npm run preview
```

El proyecto también incluye `npm run lint` para ejecutar ESLint.

## Funcionalidades implementadas

- **Inicio de sesión y registro:** el acceso solicita primero el correo y después ofrece iniciar sesión o crear cuenta sin consultar ni revelar si ese correo está registrado. Los errores de inicio de sesión y duplicidad de registro son genéricos; el servidor valida y evita cuentas duplicadas. Los empleados se registran como Cajeros; crear una cuenta Administrador requiere un código de autorización validado únicamente por Laravel. «Recordarme» usa la cookie persistente y el token de recuerdo administrados por Laravel.
- **Dashboard:** resumen de productos, existencias, ventas del día y productos más vendidos consultados desde Laravel.
- **Productos:** consulta para ambos roles; alta, edición y eliminación protegidas para Administradores.
- **Inventario:** consulta desde MySQL; los cambios de existencias se validan y guardan en Laravel.
- **Punto de venta y carrito:** búsqueda y selección de productos, ajuste de cantidades y descuento, cálculo de subtotal y total, selección de efectivo/tarjeta/transferencia y validación de stock. La pantalla permite confirmar los pagos con tarjeta o transferencia, pero no procesa pagos bancarios.
- **Ventas:** Laravel registra cada operación y actualiza stock en una transacción. Los cajeros solo pueden consultar ventas propias; los administradores pueden consultar todas. Se conservan historial y comprobantes.
- **Reportes:** acceso exclusivo para Administradores; se calculan en Laravel desde las ventas almacenadas.
- **Empleados:** los Administradores buscan, consultan, registran y editan cuentas Cajero, y pueden activarlas o desactivarlas. La sección usa la tabla `usuarios`; no elimina cuentas ni sus ventas históricas.
- **Usuarios y roles:** Administradores gestionan cuentas, asignan los roles existentes y activan/desactivan usuarios. El servidor impide cambiar el rol propio y protege también los endpoints.
- **Mi cuenta y preferencias:** consulta del nombre, correo, rol, estado y fecha de registro; edición del nombre, cambio de contraseña con verificación de la contraseña actual y cierre de sesión. También permite cargar o eliminar la foto de perfil y ajustar la apariencia (tema y paleta de color). Cada cuenta solo puede consultar y modificar sus propios datos.
- **Navegación protegida:** requiere sesión; React oculta secciones no autorizadas y Laravel aplica la autorización real.

La migración de `remember_token` es aditiva y permite que Laravel mantenga la sesión al usar «Recordarme». Ejecuta `php artisan migrate` desde `backend/` para aplicarla; no elimina ni recrea tablas o datos.

Los productos, usuarios, ventas y preferencias de perfil se gestionan mediante Laravel y MySQL. Tema, paleta y encuadre se guardan asociados a cada usuario; las fotografías se almacenan en el disco público de Laravel y se validan en el servidor. Las preferencias antiguas del navegador se migran al servidor al iniciar sesión, sin borrar los datos locales. Los antiguos registros de productos y ventas en `localStorage` se conservan intactos en cada navegador, pero no se importan automáticamente ni se usan para autorizar o registrar nuevas operaciones. El carrito se mantiene durante la operación actual.

Configura `ADMIN_REGISTRATION_CODE` en `backend/.env` para habilitar el registro de Administradores. La variable está vacía en `backend/.env.example`; no publiques el código ni lo incluyas en el frontend. Cambia el valor local de pruebas antes de desplegar la aplicación.

### Recuperación de contraseña

La recuperación utiliza el Password Broker de Laravel y la tabla `password_reset_tokens`; los enlaces vencen después de 60 minutos. El enlace apunta a `${FRONTEND_URL}/restablecer-contrasena` e incluye el correo y el token en la URL. Configura `FRONTEND_URL` con la dirección de React/Vite (por ejemplo, `http://localhost:5173`).

Para envío real, configura en `backend/.env` `MAIL_MAILER=smtp`, `MAIL_SCHEME`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` y `MAIL_FROM_NAME` con los datos proporcionados por el servicio de correo. El `.env.example` contiene valores ilustrativos, no credenciales válidas. Para el puerto `587` normalmente se usa `MAIL_SCHEME=smtp` con STARTTLS; para el puerto `465`, normalmente `MAIL_SCHEME=smtps` con TLS implícito. También se admite `MAIL_ENCRYPTION=ssl` para instalaciones anteriores. No uses `MAIL_MAILER=log` para solicitudes de recuperación: el mailer de log puede escribir el token y el enlace privado completos en `laravel.log`.

Para Gmail, se requiere una cuenta habilitada para SMTP, verificación en dos pasos y una contraseña de aplicación (no la contraseña normal). Usa `MAIL_HOST=smtp.gmail.com`, puerto `587` y `MAIL_SCHEME=smtp`; el remitente debe ser una dirección permitida por esa cuenta. Otros proveedores suelen requerir que habilites SMTP/autenticación, verifiques al remitente o dominio y uses credenciales SMTP específicas. No asumas que una cuenta institucional permite SMTP autenticado: confirma el host, puerto, cifrado, método de autenticación y políticas de envío con el administrador o proveedor. Un proveedor puede requerir una contraseña de aplicación o una API/transacción aparte.

Después de cambiar el `.env`, ejecuta `php artisan config:clear` desde `backend/` (y reinicia `php artisan serve` si está corriendo). En la pantalla `/recuperar-contrasena`, solicita un enlace para una cuenta a la que tengas acceso. Comprueba que llegue a la bandeja de entrada o spam, que el remitente sea el esperado y que el enlace abra el frontend; completa el formulario antes de los 60 minutos y confirma que la nueva contraseña permite iniciar sesión. Una respuesta exitosa de Laravel por sí sola no prueba la entrega. Los tests interceptan las notificaciones y no envían correo real; ante un fallo SMTP la API devuelve un error genérico y registra solo el tipo de excepción, sin dirección, token ni enlace.

Como alternativa, para asignar el rol Administrador desde la consola del servidor, ejecuta desde `backend/`:

```bash
php artisan mini-super:promote-admin correo@example.com
```

El comando solo funciona desde la consola del servidor y no cambia contraseñas. Los roles Administrador y Cajero son los dos registros existentes en `roles`; no se crean roles dinámicos.

## Base de datos `mini_super`

`mini_super` es la base de datos de un sistema de punto de venta (POS) e inventario desarrollado en Laravel. Las tablas siguientes corresponden al esquema definido por las migraciones del backend. Los campos `created_at` y `updated_at` se generan con las marcas de tiempo de Laravel, excepto donde se indica lo contrario.

### Tablas y campos

#### `categorias`

Almacena las categorías que organizan el catálogo de productos.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador de la categoría. |
| `nombre` | VARCHAR(255) | Único | Nombre de la categoría. |
| `descripcion` | TEXT, nullable | — | Descripción opcional. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `productos`

Contiene el catálogo de artículos, sus precios, existencias y categoría.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador del producto. |
| `nombre` | VARCHAR(255) | Único | Nombre del producto. |
| `descripcion` | TEXT, nullable | — | Descripción opcional. |
| `precio` | DECIMAL(10,2), sin signo | — | Precio actual del producto. |
| `stock` | INT sin signo | — | Existencias actuales. |
| `categoria_id` | BIGINT | FK → `categorias.id` | Categoría a la que pertenece. |
| `estado` | TINYINT (booleano) | — | Indica si el producto está activo. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `ventas`

Registra los tickets y operaciones de venta, asociados al usuario que las realizó.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador de la venta. |
| `usuario_id` | BIGINT | FK → `usuarios.id` | Usuario que registró la venta. |
| `fecha` | DATETIME | — | Fecha y hora de la venta. |
| `subtotal`, `descuento`, `total` | DECIMAL(10,2), sin signo | — | Importes de la operación; el descuento inicia en cero. |
| `metodo_pago` | ENUM | — | Método: `efectivo`, `tarjeta` o `transferencia`. |
| `operation_id` | UUID, nullable | Único | Identificador opcional para reconocer una operación repetida. |
| `dinero_recibido`, `cambio` | DECIMAL(10,2), sin signo, nullable | — | Importe recibido y cambio, cuando corresponda. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `detalle_ventas`

Almacena los productos, cantidades y precios correspondientes a cada venta.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador del renglón de venta. |
| `venta_id` | BIGINT | FK → `ventas.id` | Venta a la que pertenece el renglón. |
| `producto_id` | BIGINT | FK → `productos.id` | Producto vendido. |
| `cantidad` | INT sin signo | — | Unidades vendidas. |
| `precio_unitario` | DECIMAL(10,2), sin signo | — | Precio del producto al momento de la venta. |
| `subtotal` | DECIMAL(10,2), sin signo | — | Importe del renglón. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

La migración también define un índice compuesto sobre `venta_id` y `producto_id`.

#### `movimientos_inventario`

Registra entradas y salidas de mercancía, incluyendo las existencias antes y después del movimiento. Funciona como historial o kardex del inventario.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador del movimiento. |
| `operation_id` | UUID | Único | Identificador de idempotencia del movimiento. |
| `producto_id` | BIGINT | FK → `productos.id` | Producto afectado. |
| `usuario_id` | BIGINT | FK → `usuarios.id` | Usuario responsable del movimiento. |
| `venta_id` | BIGINT, nullable | FK → `ventas.id` | Venta asociada, si el movimiento se origina en una venta. |
| `tipo` | ENUM | — | Tipo de movimiento: `entrada` o `salida`. |
| `cantidad` | INT sin signo | — | Unidades del movimiento. |
| `existencias_anteriores`, `existencias_posteriores` | INT sin signo | — | Stock antes y después del movimiento. |
| `motivo` | VARCHAR(1000) | — | Motivo del movimiento. |
| `fecha_movimiento` | DATETIME | — | Fecha y hora del movimiento. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

Se impone unicidad sobre `venta_id` y `producto_id`, además de índices por producto/fecha y usuario/fecha.

#### `usuarios`

Almacena las cuentas del personal que utiliza el sistema y sus preferencias de perfil.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador del usuario. |
| `nombre` | VARCHAR(255) | — | Nombre del usuario. |
| `correo` | VARCHAR(255) | Único | Correo para identificar la cuenta. |
| `password` | VARCHAR(255) | — | Contraseña almacenada por Laravel. |
| `rol_id` | BIGINT | FK → `roles.id` | Rol asignado al usuario. |
| `estado` | TINYINT (booleano) | — | Indica si la cuenta está activa. |
| `preferencias` | JSON, nullable | — | Preferencias de perfil. |
| `foto_perfil` | VARCHAR(255), nullable | — | Ruta de la foto de perfil. |
| `remember_token` | VARCHAR(100), nullable | — | Token usado por la opción de sesión persistente. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `roles`

Define los perfiles y permisos asignables al personal. La aplicación utiliza los perfiles Administrador y Cajero.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | BIGINT | PK | Identificador del rol. |
| `nombre` | VARCHAR(255) | Único | Nombre del perfil. |
| `descripcion` | TEXT, nullable | — | Descripción opcional del perfil. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `configuracion_tienda`

Almacena los datos generales del negocio que se muestran en la tienda y sus tickets. Es una tabla de configuración de una sola instancia y no tiene relaciones foráneas definidas.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | TINYINT sin signo | PK | Identificador de configuración, definido manualmente. |
| `nombre_comercial` | VARCHAR(150) | — | Nombre del negocio. |
| `direccion` | VARCHAR(255), nullable | — | Dirección. |
| `telefono` | VARCHAR(40), nullable | — | Teléfono de contacto. |
| `correo` | VARCHAR(255), nullable | — | Correo del negocio. |
| `logo_path` | VARCHAR(255), nullable | — | Ruta del logotipo. |
| `mensaje_ticket` | VARCHAR(500), nullable | — | Mensaje opcional para el ticket. |
| `latitud`, `longitud` | DECIMAL(10,7), nullable | — | Coordenadas del negocio. |
| `created_at`, `updated_at` | TIMESTAMP | — | Fechas de creación y actualización. |

#### `password_reset_tokens`

Administra los tokens para recuperar contraseñas mediante el Password Broker de Laravel.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `email` | VARCHAR(255) | PK | Correo asociado a la solicitud de restablecimiento. |
| `token` | VARCHAR(255) | — | Token de recuperación. |
| `created_at` | TIMESTAMP, nullable | — | Fecha de creación del token. |

#### `migrations`

Tabla de soporte de Laravel que registra las migraciones ejecutadas; no representa datos del negocio ni tiene relaciones con las otras tablas.

| Campo | Tipo | Clave | Función |
|---|---|---|---|
| `id` | INT | PK | Identificador del registro de migración. |
| `migration` | VARCHAR(255) | — | Nombre de la migración ejecutada. |
| `batch` | INT | — | Grupo de ejecución al que pertenece. |

### Diagrama entidad-relación

El diagrama incluye las diez tablas. En el caso de `movimientos_inventario`, `venta_id` es opcional: un movimiento puede no pertenecer a una venta.

```mermaid
erDiagram
    ROLES {
        bigint id PK
        varchar nombre UK
        text descripcion
        timestamp created_at
        timestamp updated_at
    }
    USUARIOS {
        bigint id PK
        varchar nombre
        varchar correo UK
        varchar password
        bigint rol_id FK
        boolean estado
        json preferencias
        varchar foto_perfil
        varchar remember_token
        timestamp created_at
        timestamp updated_at
    }
    CATEGORIAS {
        bigint id PK
        varchar nombre UK
        text descripcion
        timestamp created_at
        timestamp updated_at
    }
    PRODUCTOS {
        bigint id PK
        varchar nombre UK
        text descripcion
        decimal precio
        int stock
        bigint categoria_id FK
        boolean estado
        timestamp created_at
        timestamp updated_at
    }
    VENTAS {
        bigint id PK
        bigint usuario_id FK
        datetime fecha
        decimal subtotal
        decimal descuento
        decimal total
        enum metodo_pago
        uuid operation_id UK
        decimal dinero_recibido
        decimal cambio
        timestamp created_at
        timestamp updated_at
    }
    DETALLE_VENTAS {
        bigint id PK
        bigint venta_id FK
        bigint producto_id FK
        int cantidad
        decimal precio_unitario
        decimal subtotal
        timestamp created_at
        timestamp updated_at
    }
    MOVIMIENTOS_INVENTARIO {
        bigint id PK
        uuid operation_id UK
        bigint producto_id FK
        bigint usuario_id FK
        bigint venta_id FK
        enum tipo
        int cantidad
        int existencias_anteriores
        int existencias_posteriores
        varchar motivo
        datetime fecha_movimiento
        timestamp created_at
        timestamp updated_at
    }
    CONFIGURACION_TIENDA {
        tinyint id PK
        varchar nombre_comercial
        varchar direccion
        varchar telefono
        varchar correo
        varchar logo_path
        varchar mensaje_ticket
        decimal latitud
        decimal longitud
        timestamp created_at
        timestamp updated_at
    }
    PASSWORD_RESET_TOKENS {
        varchar email PK
        varchar token
        timestamp created_at
    }
    MIGRATIONS {
        int id PK
        varchar migration
        int batch
    }

    ROLES ||--o{ USUARIOS : asigna
    USUARIOS ||--o{ VENTAS : registra
    CATEGORIAS ||--o{ PRODUCTOS : clasifica
    VENTAS ||--o{ DETALLE_VENTAS : contiene
    PRODUCTOS ||--o{ DETALLE_VENTAS : aparece
    PRODUCTOS ||--o{ MOVIMIENTOS_INVENTARIO : registra
    USUARIOS ||--o{ MOVIMIENTOS_INVENTARIO : ejecuta
    VENTAS o|--o{ MOVIMIENTOS_INVENTARIO : referencia_opcional
```

### Tipos de datos y claves

| Tipo | Uso en el esquema |
|---|---|
| `INT` / `BIGINT` | Identificadores y cantidades. Laravel define `id` y `foreignId` como enteros grandes sin signo; las cantidades usan enteros sin signo. |
| `VARCHAR` | Nombres, correos, rutas y otros textos cortos. |
| `TEXT` | Descripciones opcionales. |
| `DECIMAL` | Precios, descuentos, subtotales, totales, importes y coordenadas con precisión decimal. |
| `DATETIME` / `TIMESTAMP` | Fechas y horas de ventas, movimientos y marcas de tiempo del registro. |
| `TINYINT` | Estados booleanos (`estado`) y el identificador de `configuracion_tienda`. |
| `UUID` | Identificadores de operación para reconocer solicitudes repetidas. |
| `ENUM` | Valores restringidos para métodos de pago y tipos de movimiento. |
| `JSON` | Preferencias de usuario. |

La **llave primaria (PK)** identifica de forma única cada fila de una tabla. La **llave foránea (FK)** referencia una llave de otra tabla para relacionar registros y mantener su integridad. Las migraciones restringen la eliminación de registros referenciados en las relaciones definidas.

### Relaciones y cardinalidades

| Relación | Cardinalidad | Función |
|---|---|---|
| `roles` → `usuarios` (`usuarios.rol_id`) | 1:N | Un rol puede asignarse a varios usuarios; cada usuario tiene un rol. |
| `usuarios` → `ventas` (`ventas.usuario_id`) | 1:N | Un usuario puede registrar varias ventas; cada venta corresponde a un usuario. |
| `categorias` → `productos` (`productos.categoria_id`) | 1:N | Una categoría puede agrupar varios productos; cada producto tiene una categoría. |
| `ventas` → `detalle_ventas` (`detalle_ventas.venta_id`) | 1:N | Una venta puede contener varios renglones; cada renglón pertenece a una venta. |
| `productos` → `detalle_ventas` (`detalle_ventas.producto_id`) | 1:N | Un producto puede aparecer en varios renglones de venta. |
| `productos` → `movimientos_inventario` (`movimientos_inventario.producto_id`) | 1:N | Un producto puede tener muchos movimientos de inventario. |
| `usuarios` → `movimientos_inventario` (`movimientos_inventario.usuario_id`) | 1:N | Un usuario puede registrar varios movimientos. |
| `ventas` → `movimientos_inventario` (`movimientos_inventario.venta_id`) | 1:N, opcional desde el movimiento | Una venta puede relacionarse con varios movimientos; cada movimiento puede estar asociado a cero o una venta. |

`configuracion_tienda`, `password_reset_tokens` y `migrations` no tienen relaciones foráneas directas con las demás tablas en las migraciones.

### Justificación del diseño

- **Tercera forma normal (3FN):** el diseño organiza roles, usuarios, categorías, productos, ventas y movimientos en tablas separadas, relacionándolas mediante claves en lugar de repetir sus datos descriptivos en cada registro.
- **Ventas y detalle separados:** `ventas` conserva los datos generales de la operación, mientras `detalle_ventas` guarda cada producto y cantidad. Esto permite registrar varios artículos en una venta sin duplicar la cabecera.
- **Precio histórico:** `detalle_ventas.precio_unitario` guarda el precio aplicado al vender, independiente de cambios posteriores al precio actual de `productos`.
- **Prevención de operaciones duplicadas:** `operation_id` es un UUID único en `movimientos_inventario` y un UUID único nullable en `ventas`; estos identificadores permiten reconocer y evitar el registro repetido de una misma operación.
- **Historial de inventario:** `movimientos_inventario` conserva el tipo, la cantidad y las existencias previas y posteriores para consultar el kardex.
- **Bajas lógicas:** `estado` en `productos` y `usuarios` permite desactivar registros sin eliminarlos y conservar su historial relacionado.

## Documentación de API – Endpoints

Esta sección resume las 30 rutas de `routes/api.php` que utilizan GET o POST. El inventario completo de las 40 rutas —incluidos PUT, PATCH y DELETE—, con método, endpoint, URL local completa y descripción, está en [docs/api-endpoints.md](./docs/api-endpoints.md). Ahí también se documentan la URL base de React, la disponibilidad de producción, la ruta CSRF de Sanctum y la comparación con Postman.

Las rutas de API tienen el prefijo `/api`. En los ejemplos, configura `{{baseUrl}}` en Postman con el origen donde corre Laravel, por ejemplo `http://localhost:8000`; no agregues `/api` a esa variable.

### Acceso, contenido y autenticación

- Los endpoints que reciben o devuelven JSON usan `Accept: application/json`; para cuerpos JSON agrega `Content-Type: application/json`.
- La autenticación es mediante sesión/cookies de Sanctum. La API no devuelve un token Bearer al iniciar sesión. Para probarla desde Postman, solicita primero la cookie CSRF, conserva las cookies y envía la cookie de sesión en las solicitudes autenticadas. En solicitudes POST de una sesión stateful, envía también `X-XSRF-TOKEN` con el valor de la cookie `XSRF-TOKEN` decodificado.
- Los grupos protegidos requieren una sesión autenticada y una cuenta activa. Las rutas administrativas requieren además el rol Administrador.
- Las solicitudes de preferencias con fotografía y de configuración de tienda pueden usar `multipart/form-data`; deja que Postman genere el encabezado `Content-Type` con su boundary.
- Respuestas comunes respaldadas por la implementación: `200` para consultas y operaciones exitosas; `201` para registros creados; `401` si falta la sesión o la cuenta está inactiva; `403` si el rol no está autorizado; `404` para un recurso no encontrado; `422` para datos inválidos o reglas de negocio; `429` al exceder límites de solicitudes. En cada endpoint se indican los casos adicionales conocidos.

### Resumen de endpoints GET y POST

#### Autenticación y recuperación de contraseña

| Método | URL | Descripción |
|---|---|---|
| GET | `/sanctum/csrf-cookie` | Prepara cookies CSRF para la sesión stateful de Sanctum. |
| POST | `/api/register` | Registra una cuenta Cajero o, si está habilitado, Administrador. |
| POST | `/api/login` | Inicia sesión y devuelve los datos del usuario. |
| POST | `/api/logout` | Cierra la sesión actual. |
| POST | `/api/password/forgot` | Solicita el envío de un enlace de recuperación. |
| POST | `/api/password/reset` | Restablece la contraseña usando un token válido. |

#### Usuarios, empleados y roles

| Método | URL | Descripción |
|---|---|---|
| GET | `/api/user` | Consulta la cuenta autenticada. |
| POST | `/api/profile/preferences` | Actualiza preferencias de apariencia y, opcionalmente, la foto de perfil. |
| GET | `/api/users/count` | Consulta el total de cuentas; solo Administrador. |
| GET | `/api/admin/roles` | Lista los roles existentes; solo Administrador. |
| GET | `/api/admin/users` | Lista usuarios; solo Administrador. |
| POST | `/api/admin/users` | Crea una cuenta con un rol asignado; solo Administrador. |
| GET | `/api/admin/employees` | Lista empleados Cajero; permite búsqueda; solo Administrador. |
| POST | `/api/admin/employees` | Registra un empleado con rol Cajero; solo Administrador. |
| GET | `/api/admin/employees/{user}` | Consulta un empleado Cajero por ID; solo Administrador. |
| POST | `/api/admin/employees/{user}/password` | Restablece la contraseña de un empleado; solo Administrador. |

#### Categorías y productos

| Método | URL | Descripción |
|---|---|---|
| GET | `/api/categories` | Consulta las categorías. |
| POST | `/api/categories` | Crea una categoría; solo Administrador. |
| GET | `/api/products` | Consulta productos activos; acepta búsqueda. |
| POST | `/api/products` | Registra un producto y sus existencias iniciales; solo Administrador. |

#### Inventario y movimientos

| Método | URL | Descripción |
|---|---|---|
| GET | `/api/inventory` | Consulta existencias y estado de inventario de los productos. |
| GET | `/api/inventory/movements` | Consulta movimientos paginados; solo Administrador. |
| POST | `/api/inventory/movements` | Registra una entrada o salida manual; solo Administrador. |

#### Ventas y reportes

| Método | URL | Descripción |
|---|---|---|
| GET | `/api/dashboard` | Consulta resumen del dashboard. |
| GET | `/api/sales` | Consulta las ventas visibles para el usuario autenticado. |
| POST | `/api/sales` | Registra una venta y descuenta existencias. |
| GET | `/api/sales/{sale}` | Consulta una venta por ID, con sus renglones. |
| GET | `/api/reports/sales` | Genera un reporte por intervalo de fechas; solo Administrador. |

No existe una ruta independiente para `detalle_ventas`: los detalles se incluyen como `items` al consultar una venta y al registrar una venta.

#### Configuración de tienda

| Método | URL | Descripción |
|---|---|---|
| GET | `/api/store-settings` | Consulta la configuración de tienda. |
| POST | `/api/store-settings` | Guarda la configuración y, opcionalmente, el logotipo; solo Administrador. |
| POST | `/api/store-settings/reverse-geocode` | Busca una dirección a partir de coordenadas; solo Administrador. |

### Autenticación y recuperación de contraseña

#### GET `/sanctum/csrf-cookie` — Preparar cookie CSRF

- **Acceso:** público; ruta de soporte registrada por Sanctum, no es una página web ni pertenece a `routes/api.php`.
- **Parámetros y body:** ninguno. No devuelve un cuerpo JSON; establece las cookies CSRF necesarias para la sesión stateful.
- **Postman:** `GET {{baseUrl}}/sanctum/csrf-cookie`. Conserva las cookies en el cookie jar de Postman. No agregues `/api` a esta URL.
- **Respuesta/código:** respuesta HTTP con cookies; el formato JSON y el código de respuesta no están especificados por el código de la aplicación.

#### POST `/api/register` — Registrar cuenta

- **Acceso:** público; límite de 5 solicitudes por minuto.
- **Parámetros:** ninguno. **Body JSON:** `account_type` (`employee` o `administrator`), `nombre`, `correo`, `password`, `password_confirmation`; `admin_registration_code` es requerido para `administrator`.
- **Postman:** `POST {{baseUrl}}/api/register`, encabezados `Accept: application/json` y `Content-Type: application/json`.

```json
{
  "account_type": "employee",
  "nombre": "Ana López",
  "correo": "ana@example.com",
  "password": "PruebaSegura1!",
  "password_confirmation": "PruebaSegura1!"
}
```

- **Respuesta de ejemplo (201):**

```json
{
  "user": {
    "id": 12,
    "username": "Ana López",
    "email": "ana@example.com",
    "role": "cashier",
    "roleName": "Cajero",
    "active": true,
    "registeredAt": "2026-12-02T18:00:00.000000Z",
    "preferences": null
  }
}
```

- **Códigos:** `201` creado; `422` validación o código de Administrador incorrecto; `429` límite excedido; `500` rol no configurado; `503` registro de Administradores deshabilitado.

#### POST `/api/login` — Iniciar sesión

- **Acceso:** público; límite de 6 solicitudes por minuto.
- **Parámetros:** ninguno. **Body JSON:** `correo` y `password` requeridos; `remember` booleano opcional.
- **Postman:** `POST {{baseUrl}}/api/login`, con `Accept` y `Content-Type` JSON. Usa las cookies CSRF preparadas previamente; conserva la cookie de sesión devuelta.

```json
{
  "correo": "ana@example.com",
  "password": "PruebaSegura1!",
  "remember": false
}
```

- **Respuesta de ejemplo (200):** contiene `user` con la misma estructura documentada en el registro.
- **Códigos:** `200` sesión iniciada; `401` correo o contraseña incorrectos; `422` validación; `429` límite excedido. No se emite token Bearer.

#### POST `/api/logout` — Cerrar sesión

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno.
- **Postman:** `POST {{baseUrl}}/api/logout`, encabezados JSON, cookie de sesión y `X-XSRF-TOKEN`.
- **Respuesta de ejemplo (200):** `[]`; invalida la sesión actual.
- **Códigos:** `200`; `401` sesión no válida o cuenta inactiva.

#### POST `/api/password/forgot` — Solicitar recuperación

- **Acceso:** público; límite de 5 solicitudes por minuto.
- **Body JSON:** `correo` requerido, formato email, máximo 255 caracteres.
- **Postman:** `POST {{baseUrl}}/api/password/forgot`, encabezados JSON.

```json
{ "correo": "ana@example.com" }
```

- **Respuesta de ejemplo (200):** `{"message":"Si el correo está registrado, recibirás un enlace para restablecer tu contraseña."}`. El mensaje no revela si la cuenta existe.
- **Códigos:** `200`; `422` validación; `429` límite excedido; `503` fallo al enviar el correo.

#### POST `/api/password/reset` — Restablecer contraseña

- **Acceso:** público; límite de 5 solicitudes por minuto.
- **Body JSON:** `correo`, `token`, `password` y `password_confirmation`, todos requeridos. La contraseña requiere mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.
- **Postman:** `POST {{baseUrl}}/api/password/reset`, encabezados JSON.

```json
{
  "correo": "ana@example.com",
  "token": "{{resetToken}}",
  "password": "NuevaPrueba1!",
  "password_confirmation": "NuevaPrueba1!"
}
```

- **Respuesta de ejemplo (200):** `{"message":"La contraseña se cambió correctamente."}`.
- **Códigos:** `200`; `422` validación o enlace inválido/expirado; `429` límite excedido.

### Usuarios, empleados y roles

#### GET `/api/user` — Consultar usuario autenticado

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/user`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"user":{"id":12,"username":"Ana López","email":"ana@example.com","role":"cashier","roleName":"Cajero","active":true,"registeredAt":"2026-12-02T18:00:00.000000Z","preferences":null}}`.
- **Códigos:** `200`; `401` sesión no válida o cuenta inactiva.

#### POST `/api/profile/preferences` — Actualizar preferencias

- **Acceso:** sesión autenticada y cuenta activa; solo modifica las preferencias de la cuenta autenticada.
- **Body:** `multipart/form-data` en Postman. `theme` opcional (`light`, `dark` o `system`); `palette` opcional (`red`, `blue`, `purple`, `green`, `pink`, `orange`, `gray`, `turquoise` o `yellow`); `photoCrop` opcional con `x` y `y` entre -8000 y 300, y `zoom` entre 1 y 3; `photo` es un archivo opcional JPEG, PNG o WebP de hasta 256 KB y dimensiones máximas de 8000 × 8000 píxeles. En multipart, envía `photoCrop` como texto JSON.
- **Postman:** `POST {{baseUrl}}/api/profile/preferences`, **Body → form-data**, con cookie de sesión y `X-XSRF-TOKEN`; deja que Postman establezca el encabezado multipart.

```text
theme: light
palette: red
photoCrop: {"x":0,"y":0,"zoom":1}
photo: [seleccionar archivo opcional]
```

- **Respuesta de ejemplo (200):** `{"preferences":{"theme":"light","palette":"red","profilePhoto":null,"photoCrop":{"x":0,"y":0,"zoom":1}}}`.
- **Códigos:** `200`; `401`; `422` valores, encuadre o archivo inválidos.

#### GET `/api/users/count` — Contar usuarios

- **Acceso:** Administrador.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/users/count`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"count":12}`.
- **Códigos:** `200`; `401` sesión no válida; `403` rol no autorizado.

#### GET `/api/admin/roles` — Listar roles

- **Acceso:** Administrador.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/admin/roles`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"nombre":"Administrador","descripcion":null},{"id":2,"nombre":"Cajero","descripcion":null}]}`.
- **Códigos:** `200`; `401`; `403`.

#### GET `/api/admin/users` — Listar usuarios

- **Acceso:** Administrador.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/admin/users`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"data":[{"id":12,"name":"Ana López","email":"ana@example.com","roleId":2,"roleName":"Cajero","active":true}]}`.
- **Códigos:** `200`; `401`; `403`.

#### POST `/api/admin/users` — Crear usuario

- **Acceso:** Administrador.
- **Body JSON:** `name`, `email`, `password`, `password_confirmation` y `roleId` requeridos; `active` booleano opcional.
- **Postman:** `POST {{baseUrl}}/api/admin/users`, con JSON y cookie de sesión administrativa.

```json
{
  "name": "Ana López",
  "email": "ana@example.com",
  "password": "PruebaSegura1!",
  "password_confirmation": "PruebaSegura1!",
  "roleId": 2,
  "active": true
}
```

- **Respuesta de ejemplo (201):** `{"data":{"id":12,"name":"Ana López","email":"ana@example.com","roleId":2,"roleName":"Cajero","active":true}}`.
- **Códigos:** `201`; `401`; `403`; `422` validación, correo duplicado o rol inexistente.

#### GET `/api/admin/employees` — Listar o buscar empleados

- **Acceso:** Administrador.
- **Parámetros:** `search` opcional en query; busca por nombre o correo. **Body:** ninguno.
- **Postman:** `GET {{baseUrl}}/api/admin/employees?search=ana`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"data":[{"id":12,"name":"Ana López","email":"ana@example.com","roleName":"Cajero","active":true,"registeredAt":"2026-12-02T18:00:00.000000Z"}]}`.
- **Códigos:** `200`; `401`; `403`.

#### POST `/api/admin/employees` — Crear empleado Cajero

- **Acceso:** Administrador. El rol Cajero se asigna en el servidor; no se recibe como parámetro.
- **Body JSON:** `name`, `email`, `password` y `password_confirmation`, requeridos.
- **Postman:** `POST {{baseUrl}}/api/admin/employees`, con JSON y cookie de sesión administrativa.

```json
{
  "name": "Luis Pérez",
  "email": "luis@example.com",
  "password": "PruebaSegura1!",
  "password_confirmation": "PruebaSegura1!"
}
```

- **Respuesta de ejemplo (201):** `{"data":{"id":13,"name":"Luis Pérez","email":"luis@example.com","roleName":"Cajero","active":true,"registeredAt":"2026-12-02T18:00:00.000000Z"}}`.
- **Códigos:** `201`; `401`; `403`; `422` validación o correo duplicado; `500` rol Cajero sin configurar.

#### GET `/api/admin/employees/{user}` — Consultar empleado

- **Acceso:** Administrador; `{user}` es el ID del usuario y debe corresponder a un Cajero.
- **Parámetros/body:** ID en la ruta; sin query ni body.
- **Postman:** `GET {{baseUrl}}/api/admin/employees/13`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"data":{"id":13,"name":"Luis Pérez","email":"luis@example.com","roleName":"Cajero","active":true,"registeredAt":"2026-12-02T18:00:00.000000Z"}}`.
- **Códigos:** `200`; `401`; `403`; `404` usuario inexistente o no Cajero.

#### POST `/api/admin/employees/{user}/password` — Restablecer contraseña de empleado

- **Acceso:** Administrador; `{user}` debe corresponder a un Cajero.
- **Body JSON:** `password` y `password_confirmation`, requeridos; mínimo 8 caracteres.
- **Postman:** `POST {{baseUrl}}/api/admin/employees/13/password`, con JSON y cookie de sesión administrativa.

```json
{
  "password": "NuevaPrueba1!",
  "password_confirmation": "NuevaPrueba1!"
}
```

- **Respuesta de ejemplo (200):** `{"message":"La contraseña del empleado se restableció correctamente."}`.
- **Códigos:** `200`; `401`; `403`; `404` usuario inexistente o no Cajero; `422` validación.

### Categorías y productos

#### GET `/api/categories` — Consultar categorías

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/categories`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"name":"Lácteos","description":"Productos refrigerados"}]}`.
- **Códigos:** `200`; `401`.

#### POST `/api/categories` — Crear categoría

- **Acceso:** Administrador.
- **Body JSON:** `name` requerido (máximo 255); `description` opcional, nullable (máximo 5000).
- **Postman:** `POST {{baseUrl}}/api/categories`, con JSON y cookie de sesión administrativa.

```json
{
  "name": "Lácteos",
  "description": "Productos refrigerados"
}
```

- **Respuesta de ejemplo (201):** `{"data":{"id":1,"name":"Lácteos","description":"Productos refrigerados"}}`.
- **Códigos:** `201`; `401`; `403`; `422` validación o nombre duplicado.

#### GET `/api/products` — Consultar productos

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros:** `search` opcional en query; busca por nombre o ID. **Body:** ninguno.
- **Postman:** `GET {{baseUrl}}/api/products?search=leche`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"name":"Leche entera","category":"Lácteos","categoryId":1,"price":25.5,"stock":10}]}`. Solo incluye productos activos.
- **Códigos:** `200`; `401`.

#### POST `/api/products` — Registrar producto

- **Acceso:** Administrador.
- **Body JSON:** `name`, `categoryId`, `price` y `stock`, requeridos. `price` debe ser mayor que cero y admitir hasta dos decimales; `stock` es entero no negativo. Si `stock` es mayor que cero, se registra el movimiento de entrada inicial.
- **Postman:** `POST {{baseUrl}}/api/products`, con JSON y cookie de sesión administrativa.

```json
{
  "name": "Leche entera",
  "categoryId": 1,
  "price": 25.5,
  "stock": 10
}
```

- **Respuesta de ejemplo (201):** `{"data":{"id":1,"name":"Leche entera","category":"Lácteos","categoryId":1,"price":25.5,"stock":10}}`.
- **Códigos:** `201`; `401`; `403`; `422` validación, nombre duplicado o categoría inexistente.

### Inventario y movimientos

#### GET `/api/inventory` — Consultar inventario

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/inventory`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"name":"Leche entera","category":"Lácteos","categoryId":1,"price":25.5,"stock":10,"active":true,"inventoryStatus":"sufficient"}]}`. `inventoryStatus` puede ser `out`, `low` o `sufficient`.
- **Códigos:** `200`; `401`.

#### GET `/api/inventory/movements` — Consultar movimientos

- **Acceso:** Administrador.
- **Parámetros:** `page` entero positivo opcional; `perPage` opcional de 1 a 100, predeterminado 15. **Body:** ninguno.
- **Postman:** `GET {{baseUrl}}/api/inventory/movements?page=1&perPage=15`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"productId":1,"productName":"Leche entera","type":"entrada","quantity":5,"previousStock":5,"newStock":10,"reason":"Reposición","userName":"Ana López","movementAt":"2026-12-02T18:00:00.000000Z","saleId":null}],"meta":{"currentPage":1,"lastPage":1,"total":1}}`.
- **Códigos:** `200`; `401`; `403`; `422` parámetros de paginación inválidos.

#### POST `/api/inventory/movements` — Registrar movimiento

- **Acceso:** Administrador.
- **Body JSON:** `operationId` UUID, `productId` existente, `type` (`entrada` o `salida`), `quantity` entero positivo (máximo 4294967295), `reason` (máximo 1000) y `movementAt` fecha, todos requeridos.
- **Postman:** `POST {{baseUrl}}/api/inventory/movements`, con JSON y cookie de sesión administrativa.

```json
{
  "operationId": "{{$guid}}",
  "productId": 1,
  "type": "entrada",
  "quantity": 5,
  "reason": "Reposición de prueba",
  "movementAt": "2026-12-02T10:30:00-07:00"
}
```

- **Respuesta de ejemplo (201):** `{"data":{"id":2,"productId":1,"productName":"Leche entera","type":"entrada","quantity":5,"previousStock":10,"newStock":15,"reason":"Reposición de prueba","userName":"Ana López","movementAt":"2026-12-02T17:30:00.000000Z","saleId":null}}`. Si se repite exactamente la operación, devuelve los datos previos con `"duplicate":true`.
- **Códigos:** `201` creado; `200` repetición idéntica; `401`; `403`; `409` UUID reutilizado para otra solicitud; `422` validación, producto inexistente o existencias insuficientes.

### Ventas y reportes

#### GET `/api/dashboard` — Consultar dashboard

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/dashboard`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"products":1,"inventory":[{"id":1,"name":"Leche entera","category":"Lácteos","price":25.5,"stock":10}],"salesToday":2,"revenueToday":51,"bestSellers":[{"name":"Leche entera","quantity":2}]}`. Para Administrador incluye además `userCount`.
- **Códigos:** `200`; `401`.

#### GET `/api/sales` — Listar ventas

- **Acceso:** sesión autenticada y cuenta activa. Cajero ve sus propias ventas; Administrador puede consultar todas.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/sales`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":[{"id":1,"operationId":"550e8400-e29b-41d4-a716-446655440000","number":"V-20261202-000001","createdAt":"2026-12-02T18:00:00.000000Z","date":"2026-12-02T18:00:00.000000Z","user":{"id":12,"username":"Ana López"},"items":[{"productId":1,"productName":"Leche entera","quantity":2,"unitPrice":25.5,"subtotal":51,"lineTotal":51}],"subtotal":51,"discount":0,"total":51,"paymentMethod":"efectivo","amountReceived":60,"change":9}]}`.
- **Códigos:** `200`; `401`.

#### POST `/api/sales` — Registrar venta

- **Acceso:** sesión autenticada y cuenta activa.
- **Body JSON:** `operationId` UUID e `items` (al menos un objeto con `productId` entero positivo y `quantity` de 1 a 10000) son requeridos. `paymentMethod` requerido: `efectivo`, `tarjeta` o `transferencia`. `discount` (máximo 99999999.99), `amountReceived` y `paymentConfirmed` son opcionales; efectivo requiere `amountReceived`, y tarjeta/transferencia requieren `paymentConfirmed: true`.
- **Postman:** `POST {{baseUrl}}/api/sales`, con JSON, cookie de sesión y `X-XSRF-TOKEN`.

```json
{
  "operationId": "{{$guid}}",
  "items": [
    { "productId": 1, "quantity": 2 }
  ],
  "discount": 0,
  "paymentMethod": "efectivo",
  "amountReceived": 60
}
```

- **Respuesta de ejemplo (201):** utiliza la estructura de venta descrita en `GET /api/sales`. El servidor calcula los importes, conserva el precio unitario histórico y crea los movimientos de salida. Repetir el mismo ID por el mismo usuario devuelve la venta existente.
- **Códigos:** `201` creada; `200` operación ya registrada por el mismo usuario; `401`; `409` operación ya registrada por otro usuario; `422` validación, producto no disponible, stock insuficiente, descuento mayor al subtotal, pago no confirmado o efectivo insuficiente.

#### GET `/api/sales/{sale}` — Consultar venta

- **Acceso:** sesión autenticada y cuenta activa. El Cajero solo puede consultar sus propias ventas; Administrador puede consultar cualquier venta.
- **Parámetros/body:** `{sale}` es el ID de la venta; sin query ni body.
- **Postman:** `GET {{baseUrl}}/api/sales/1`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":{"id":1,"operationId":"550e8400-e29b-41d4-a716-446655440000","number":"V-20261202-000001","createdAt":"2026-12-02T18:00:00.000000Z","date":"2026-12-02T18:00:00.000000Z","user":{"id":12,"username":"Ana López"},"items":[{"productId":1,"productName":"Leche entera","quantity":2,"unitPrice":25.5,"subtotal":51,"lineTotal":51}],"subtotal":51,"discount":0,"total":51,"paymentMethod":"efectivo","amountReceived":60,"change":9}}`.
- **Códigos:** `200`; `401`; `403` venta ajena para Cajero; `404` venta inexistente.

#### GET `/api/reports/sales` — Reporte de ventas

- **Acceso:** Administrador.
- **Parámetros:** `start_date` y `end_date` requeridos, formato `YYYY-MM-DD`; `start_date` debe ser anterior o igual a `end_date`. **Body:** ninguno.
- **Postman:** `GET {{baseUrl}}/api/reports/sales?start_date=2026-12-01&end_date=2026-12-02`, con cookie de sesión administrativa.
- **Respuesta de ejemplo (200):** `{"summary":{"rows":[{"product":"Leche entera","quantity":2,"total":51,"salesCount":1}],"categories":[{"category":"Lácteos","quantity":2,"total":51,"salesCount":1,"percentage":100}],"dailySales":[{"date":"2026-12-02","sales":1,"units":2,"revenue":51}],"hourlySales":[],"paymentMethods":[{"method":"efectivo","sales":1,"revenue":51,"percentage":100},{"method":"tarjeta","sales":0,"revenue":0,"percentage":0},{"method":"transferencia","sales":0,"revenue":0,"percentage":0}],"units":2,"revenue":51,"sales":1,"averageTicket":51,"incompleteSales":0}}`. `hourlySales` contiene datos cuando se consulta un solo día.
- **Códigos:** `200`; `401`; `403`; `422` fechas inválidas.

### Configuración de tienda

#### GET `/api/store-settings` — Consultar configuración

- **Acceso:** sesión autenticada y cuenta activa.
- **Parámetros/body:** ninguno. **Postman:** `GET {{baseUrl}}/api/store-settings`, con cookie de sesión.
- **Respuesta de ejemplo (200):** `{"data":{"storeName":"Mini Súper","address":null,"phone":null,"email":null,"latitude":null,"longitude":null,"logoUrl":null,"ticketMessage":null}}`.
- **Códigos:** `200`; `401`.

#### POST `/api/store-settings` — Actualizar configuración

- **Acceso:** Administrador.
- **Body:** `multipart/form-data`. `storeName` string requerido (máximo 150); `address` (255), `phone` (40), `email` válido (255), `ticketMessage` (500), `latitude` y `longitude` son opcionales. Las coordenadas deben enviarse juntas y deben estar entre -90..90 y -180..180, respectivamente. `logo` es opcional, acepta JPEG, PNG o WebP hasta 2 MB y dimensiones máximas de 3000 × 3000 píxeles.
- **Postman:** `POST {{baseUrl}}/api/store-settings`, pestaña **Body → form-data**, cookie de sesión administrativa. Completa los campos de texto y selecciona un archivo en `logo`; Postman configura `Content-Type`.
- **Respuesta de ejemplo (200):** `{"data":{"storeName":"Mini Súper","address":"Calle Central 10","phone":"5551234567","email":"tienda@example.com","latitude":19.4326,"longitude":-99.1332,"logoUrl":"/storage/store-logos/logo.png","ticketMessage":"Gracias por su compra"}}`.
- **Códigos:** `200`; `401`; `403`; `422` validación.

#### POST `/api/store-settings/reverse-geocode` — Buscar dirección por coordenadas

- **Acceso:** Administrador; límite de 10 solicitudes por minuto.
- **Body JSON:** `latitude` requerido entre -90 y 90; `longitude` requerido entre -180 y 180.
- **Postman:** `POST {{baseUrl}}/api/store-settings/reverse-geocode`, con JSON y cookie de sesión administrativa.

```json
{
  "latitude": 19.4326,
  "longitude": -99.1332
}
```

- **Respuesta de ejemplo (200):** `{"data":{"found":false,"address":null,"components":[]}}`. Si el servicio encuentra una dirección, los componentes dependen del resultado del servicio externo.
- **Códigos:** `200`; `401`; `403`; `422` coordenadas inválidas; `429` límite excedido; `503` servicio de direcciones no disponible.

### Rutas que no son endpoints de esta guía

La ruta web `GET /` devuelve una página HTML y no forma parte de la API. Las rutas de salud y almacenamiento no son endpoints de negocio de Mini Súper; el inventario completo de rutas de la API y la ruta auxiliar CSRF se encuentra en [docs/api-endpoints.md](./docs/api-endpoints.md). No existe un endpoint independiente de consulta para `detalle_ventas`; esa información viene incluida en las respuestas de ventas.

### Secciones en preparación

Clientes, proveedores, compras y caja siguen mostrando una pantalla de “Sección en preparación”.

## Estado actual del desarrollo

Mini Súper se encuentra en desarrollo y sus módulos están en proceso de integración y pruebas. Algunas operaciones de frontend ya están implementadas; las secciones indicadas como “en preparación” aún están pendientes.

## Créditos y referencias

- [React](https://react.dev/)
- [React DOM](https://react.dev/reference/react-dom)
- [React Router](https://reactrouter.com/)
- [Lucide](https://lucide.dev/)
- [Vite](https://vite.dev/)
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react)
- [ESLint](https://eslint.org/)
- [@eslint/js](https://www.npmjs.com/package/@eslint/js)
- [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks)
- [eslint-plugin-react-refresh](https://www.npmjs.com/package/eslint-plugin-react-refresh)
- [globals](https://github.com/sindresorhus/globals)
- [@types/react y @types/react-dom](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types)

## Seguridad del repositorio

No subas contraseñas, tokens, claves privadas ni información sensible al repositorio. Usa variables de entorno para la configuración local y mantén los archivos que las contengan fuera del control de versiones. Asegúrate de excluir, como mínimo, estos archivos y directorios mediante `.gitignore`:

```gitignore
.env
.env.local
node_modules/
dist/
```

El `.gitignore` de `mi-aplicacion/` ya contiene reglas para excluir archivos `.env`, `node_modules` y `dist`; revísalo si cambian las necesidades del proyecto.
