package com.pawchi.pawchi.controller;

import com.pawchi.pawchi.dto.ProductoRequest;
import com.pawchi.pawchi.dto.ProductoResponse;
import com.pawchi.pawchi.model.Coleccion;
import com.pawchi.pawchi.repository.ColeccionRepository;
import com.pawchi.pawchi.repository.ProductoRepository;
import com.pawchi.pawchi.service.ProductoService;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/productos")
@CrossOrigin(origins = "*")
public class ProductoController {

    private final ProductoRepository productoRepository;
    private final ColeccionRepository coleccionRepository;
    private final ProductoService productoService;

    public ProductoController(
            ProductoRepository productoRepository,
            ColeccionRepository coleccionRepository,
            ProductoService productoService
    ) {
        this.productoRepository = productoRepository;
        this.coleccionRepository = coleccionRepository;
        this.productoService = productoService;
    }

    @GetMapping
    public List<ProductoResponse> listar() {
        return productoService.listarProductos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoResponse> buscarPorId(@PathVariable Long id) {
        return productoService.buscarProductoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody ProductoRequest datos) {
        String error = validar(datos);
        if (error != null) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", error));
        }

        String codigo = codigoLimpio(datos);
        if (codigo != null && productoRepository.existsByCodigoIgnoreCase(codigo)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Ese código ya está registrado"));
        }

        Coleccion coleccion = coleccionRepository.findById(datos.coleccion().id()).orElse(null);
        if (coleccion == null) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La colección no existe"));
        }

        return ResponseEntity.ok(productoService.crear(datos, coleccion));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody ProductoRequest datos) {
        if (!productoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        String error = validar(datos);
        if (error != null) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", error));
        }

        // Al editar, el código puede repetirse solo con el propio producto (IdNot)
        String codigo = codigoLimpio(datos);
        if (codigo != null && productoRepository.existsByCodigoIgnoreCaseAndIdNot(codigo, id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Ese código ya está registrado"));
        }

        Coleccion coleccion = coleccionRepository.findById(datos.coleccion().id()).orElse(null);
        if (coleccion == null) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La colección no existe"));
        }

        Optional<ProductoResponse> actualizado = productoService.actualizar(id, datos, coleccion);
        if (actualizado.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(actualizado.get());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!productoService.eliminar(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

    // Devuelve el mensaje de error, o null si los datos están bien.
    private String validar(ProductoRequest datos) {
        if (datos.nombre() == null || datos.nombre().isBlank()) {
            return "El nombre es obligatorio";
        }
        if (datos.nombre().trim().length() > 100) {
            return "El nombre puede tener máximo 100 caracteres";
        }
        if (datos.precio() == null || datos.precio() < 0) {
            return "El precio es obligatorio y no puede ser negativo";
        }
        if (datos.stock() == null || datos.stock() < 0) {
            return "El stock es obligatorio y no puede ser negativo";
        }
        if (datos.stockCritico() != null && datos.stockCritico() < 0) {
            return "El stock crítico no puede ser negativo";
        }
        if (datos.coleccion() == null || datos.coleccion().id() == null) {
            return "Falta la colección";
        }

        String codigo = codigoLimpio(datos);
        if (codigo != null && codigo.length() > 50) {
            return "El código puede tener máximo 50 caracteres";
        }

        String imagen = datos.imagen() == null ? "" : datos.imagen().trim();
        if (!imagen.isEmpty()) {
            if (imagen.length() > 255) {
                return "La URL de la imagen puede tener máximo 255 caracteres";
            }
            boolean rutaPropia = imagen.startsWith("/");
            boolean urlWeb = imagen.startsWith("http://") || imagen.startsWith("https://");
            if (!rutaPropia && !urlWeb) {
                return "La imagen debe ser una ruta que empiece con / o una URL http(s)";
            }
        }
        return null;
    }

    private String codigoLimpio(ProductoRequest datos) {
        if (datos.codigo() == null || datos.codigo().isBlank()) {
            return null;
        }
        return datos.codigo().trim();
    }
}