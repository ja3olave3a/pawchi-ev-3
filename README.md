# Pawchi – Evaluación Parcial 3 (FullStack 2)

Tienda de blind boxes de perritos para coleccionar.

## Estructura
- `pawchi/`: backend (Spring Boot, Maven, Java 21)
- `pawchi-front/`: frontend (React + Vite, atomic design)

## Cómo ejecutar
Backend:
    cd pawchi
    ./mvnw spring-boot:run (en Windows: mvnw.cmd spring-boot:run, y en PowerShell .\mvnw.cmd spring-boot:run)
Corre en http://localhost:8080
Para la presentación y el desarrollo local no necesitas configurar ninguna clave: el proyecto usa una clave predeterminada de demostración. Esa clave es pública y solo sirve para el entorno académico local; en un despliegue real define `PAWCHI_JWT_SECRET` con una clave privada de al menos 32 bytes y no la subas al repositorio.

Frontend:
    cd pawchi-front
    npm install
    npm run dev
Corre en http://localhost:5173

## Integración inicial
- El proyecto conecta un frontend React con una API REST Spring Boot mediante `/api/v1`; el backend es una aplicación organizada por módulos, no un conjunto de microservicios independientes.
- El inicio y el catálogo consumen `GET /api/v1/productos` desde Spring Boot.
- Al ejecutar Vite, las solicitudes `/api` se reenvían a `http://localhost:8080`.
- Inicia el backend antes de abrir el catálogo; si la API no está disponible, la interfaz muestra un error y permite reintentar.
- La respuesta del endpoint expone los datos del producto, su colección y la primera URL de imagen disponible.
- `data.sql` agrega los productos de demostración que falten en la primera carga (Lineup Everyday Chaos, Fantasy Pups y Foodies), incluso al actualizar una base existente; luego registra la carga para que los productos eliminados desde el panel no se vuelvan a crear al reiniciar. Las imágenes de Fantasy Pups y Foodies se sirven desde `pawchi-front/public/images/`.
- Al iniciar, si no existen ya, se crean las cuentas de demostración ADMIN y VENDEDOR con contraseñas BCrypt; la variable `PAWCHI_DEMO_ACCOUNTS_ENABLED=false` desactiva esa creación para despliegues.
- Los datos iniciales de `data.sql` se insertan solo si no existen, para evitar duplicados al reiniciar el backend.
- Login y registro devuelven un JWT firmado con expiración y un objeto de usuario sin contraseña; `refresh` valida el JWT recibido y emite uno nuevo. Las contraseñas nuevas se guardan con BCrypt y las cuentas antiguas se actualizan a BCrypt al iniciar sesión correctamente.
- Login y registro validan que el correo tenga formato válido tanto en el frontend como en el backend. Esto revisa la sintaxis de la dirección, pero no confirma que el buzón exista; para eso se necesitaría implementar verificación por correo electrónico.
- El backend valida los JWT en las rutas protegidas: las modificaciones de productos y la gestión de usuarios requieren rol `ADMIN`; crear ventas requiere sesión, y las consultas de ventas permiten `ADMIN` y `VENDEDOR`. El catálogo, colecciones y métodos de pago/envío se pueden consultar sin iniciar sesión.
- Al iniciar, se crean de forma idempotente dos cuentas para probar la demostración (si sus correos aún no existen): `admin@pawchi.cl` / `Admin123!` y `vendedor@pawchi.cl` / `Vendedor123!`. Sus contraseñas se guardan con BCrypt. El rol `VENDEDOR` puede consultar órdenes; la gestión de usuarios y la modificación de productos siguen reservadas a `ADMIN`. Estas credenciales públicas son solo para desarrollo y demostración local; antes de un despliegue, desactiva la carga con `PAWCHI_DEMO_ACCOUNTS_ENABLED=false` y elimina las cuentas de demostración.
- Los servicios frontend usan estas rutas: `/auth/login`, `/auth/registro`, `/auth/refresh`, `/productos`, `/colecciones`, `/ventas`, `/metodos-pago`, `/metodos-envio`, `/usuarios` y `/roles` (todas bajo `/api/v1`). Al crear una venta, el backend toma el usuario del token y no requiere que el frontend envíe `usuarioId`.
- Las opciones de pago y envío se devuelven sin nombres duplicados; la carga inicial evita volver a insertar un nombre existente aunque cambien mayúsculas o espacios.

## Equipo
- Javier Olave: frontend
- Bryan Verdugo: backend
- Sebastian Muñoz: fullstack
