# Pawchi – Frontend

Frontend de la Evaluación Parcial 3 (FullStack 2), hecho con React + Vite.
El backend (Spring Boot) está en la carpeta `../pawchi`.

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

## Estructura (atomic design)

```
src/
├── components/
│   ├── atoms/        Button, Input, Label, Text, Image, Link
│   ├── molecules/    FormField, Precio, EstadoCarga
│   ├── organisms/    Navbar, Hero, ProductCard, ProductGrid, LoginForm, RegistroForm
│   └── templates/    MainLayout (Navbar + contenido + footer)
├── context/          SesionContext, CarritoContext
├── hooks/            useProductos
├── pages/            tienda, cuenta y panel de administracion
├── routes/           RutaProtegida
├── services/         api, auth, productos, ventas y usuarios
├── tests/            pruebas de interfaz, API y sesion
└── styles/           global.css
```

- Los átomos son los elementos básicos (botón, input, texto, imagen).
- Las moléculas juntan átomos (por ejemplo, Label + Input).
- Los organismos juntan moléculas y átomos (por ejemplo, la tarjeta de producto).
- El template define el diseño general de la página.
- Las páginas usan el template y los organismos.

## Conexión con el backend

- El servicio de productos llama a `GET /api/v1/productos`.
- En desarrollo, Vite reenvía `/api` a Spring Boot en `http://localhost:8080`.
- Para otra instancia o entorno, define `VITE_API_URL`; consulta `.env.example`.
- Inicia Spring Boot antes de visitar el catálogo para ver datos reales.
