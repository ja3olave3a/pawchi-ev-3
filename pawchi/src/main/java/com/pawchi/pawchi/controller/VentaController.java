package com.pawchi.pawchi.controller;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pawchi.pawchi.model.Detalle;
import com.pawchi.pawchi.model.Estado;
import com.pawchi.pawchi.model.MetodoEnvio;
import com.pawchi.pawchi.model.MetodoPago;
import com.pawchi.pawchi.model.Producto;
import com.pawchi.pawchi.model.Usuario;
import com.pawchi.pawchi.model.Venta;
import com.pawchi.pawchi.repository.DetalleRepository;
import com.pawchi.pawchi.repository.EstadoRepository;
import com.pawchi.pawchi.repository.MetodoEnvioRepository;
import com.pawchi.pawchi.repository.MetodoPagoRepository;
import com.pawchi.pawchi.repository.ProductoRepository;
import com.pawchi.pawchi.repository.UsuarioRepository;
import com.pawchi.pawchi.repository.VentaRepository;

@RestController
@RequestMapping("/api/v1/ventas")
@CrossOrigin(origins = "*")
public class VentaController {

    private final VentaRepository ventaRepository;
    private final DetalleRepository detalleRepository;
    private final UsuarioRepository usuarioRepository;
    private final EstadoRepository estadoRepository;
    private final MetodoPagoRepository metodoPagoRepository;
    private final MetodoEnvioRepository metodoEnvioRepository;
    private final ProductoRepository productoRepository;

    public VentaController(
            VentaRepository ventaRepository,
            DetalleRepository detalleRepository,
            UsuarioRepository usuarioRepository,
            EstadoRepository estadoRepository,
            MetodoPagoRepository metodoPagoRepository,
            MetodoEnvioRepository metodoEnvioRepository,
            ProductoRepository productoRepository
    ) {
        this.ventaRepository = ventaRepository;
        this.detalleRepository = detalleRepository;
        this.usuarioRepository = usuarioRepository;
        this.estadoRepository = estadoRepository;
        this.metodoPagoRepository = metodoPagoRepository;
        this.metodoEnvioRepository = metodoEnvioRepository;
        this.productoRepository = productoRepository;
    }

    @GetMapping
    public List<Venta> listar() {
        return ventaRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        Venta venta = ventaRepository.findById(id).orElse(null);
        if (venta == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Venta no encontrada"));
        }
        return ResponseEntity.ok(venta);
    }

    @GetMapping("/{id}/detalles")
    public ResponseEntity<?> obtenerDetalles(@PathVariable Long id) {
        if (!ventaRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Venta no encontrada"));
        }
        return ResponseEntity.ok(detalleRepository.findByVentaId(id));
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Map<String, Object> body, Authentication authentication) {
        Long usuarioId = Long.parseLong(authentication.getName());
        Long metodoPagoId = extraerId(body, "metodoPagoId", "metodo_pago_id");
        Long metodoEnvioId = extraerId(body, "metodoEnvioId", "metodo_envio_id");
        Long estadoId = extraerId(body, "estadoId", "estado_id");

        if (metodoPagoId == null || metodoEnvioId == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Faltan metodoPagoId o metodoEnvioId"));
        }

        String direccion = null;
        Object direccionBody = body.get("direccion");
        if (direccionBody != null && !direccionBody.toString().isBlank()) {
            direccion = direccionBody.toString().trim();
            if (direccion.length() > 300) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "La dirección puede tener máximo 300 caracteres"));
            }
        }

        Object comunaBody = body.get("comunaId");
        Long comunaId = extraerLong(comunaBody);
        if (comunaBody != null && !comunaBody.toString().isBlank() && comunaId == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "comunaId debe ser un número"));
        }
        

        Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Usuario no encontrado"));
        }

        MetodoPago metodoPago = metodoPagoRepository.findById(metodoPagoId).orElse(null);
        if (metodoPago == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Método de pago no encontrado"));
        }

        MetodoEnvio metodoEnvio = metodoEnvioRepository.findById(metodoEnvioId).orElse(null);
        if (metodoEnvio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Método de envío no encontrado"));
        }

        Estado estado = null;
        if (estadoId != null) {
            estado = estadoRepository.findById(estadoId).orElse(null);
        }
        if (estado == null) {
            estado = estadoRepository.findFirstByNombreIgnoreCaseOrderByIdAsc("PENDIENTE")
                    .orElseGet(() -> estadoRepository.findById(1L).orElse(null));
        }
        if (estado == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", "No existe un estado válido en la base de datos"));
        }

        List<Detalle> detallesPreparados = new ArrayList<>();
        double totalCalculado = 0.0;

        Object itemsObj = body.get("detalles");
        if (itemsObj == null) {
            itemsObj = body.get("items");
        }

        if (itemsObj instanceof List<?> items) {
            for (Object itemObj : items) {
                if (itemObj instanceof Map<?, ?> itemMap) {
                    Long productoId = extraerIdDesdeMapa(itemMap, "productoId", "producto_id", "id");
                    Integer cantidad = extraerEntero(itemMap.get("cantidad"));

                    if (productoId == null || cantidad == null || cantidad <= 0) {
                        return ResponseEntity.badRequest()
                                .body(Map.of("mensaje", "Cada detalle debe incluir productoId y cantidad mayor a 0"));
                    }

                    Producto producto = productoRepository.findById(productoId).orElse(null);
                    if (producto == null) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body(Map.of("mensaje", "Producto no encontrado: " + productoId));
                    }

                    double precioUnitario = producto.getPrecio() != null ? producto.getPrecio() : 0.0;
                    totalCalculado += precioUnitario * cantidad;

                    Detalle detalle = new Detalle();
                    detalle.setCantidad(cantidad);
                    detalle.setPrecioUnitario(precioUnitario);
                    detalle.setProducto(producto);
                    detallesPreparados.add(detalle);
                }
            }
        }

        Object totalBody = body.get("total");
        if (totalCalculado == 0.0 && totalBody != null) {
            Double totalManual = extraerDouble(totalBody);
            if (totalManual != null) {
                totalCalculado = totalManual;
            }
        }

        Venta venta = new Venta();
        venta.setFecha(LocalDateTime.now());
        venta.setUsuario(usuario);
        venta.setEstado(estado);
        venta.setMetodoPago(metodoPago);
        venta.setMetodoEnvio(metodoEnvio);
        venta.setTotal(totalCalculado);
        venta.setDireccion(direccion);     
        venta.setComunaId(comunaId);

        Venta ventaGuardada = ventaRepository.save(venta);

        for (Detalle detalle : detallesPreparados) {
            detalle.setVenta(ventaGuardada);
            detalleRepository.save(detalle);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(ventaGuardada);
    }

    private Long extraerId(Map<String, Object> mapa, String clave1, String clave2) {
        Object valor = mapa.get(clave1);
        if (valor == null) {
            valor = mapa.get(clave2);
        }
        return extraerLong(valor);
    }

    private Long extraerIdDesdeMapa(Map<?, ?> mapa, String clave1, String clave2, String clave3) {
        Object valor = mapa.get(clave1);
        if (valor == null) {
            valor = mapa.get(clave2);
        }
        if (valor == null) {
            valor = mapa.get(clave3);
        }
        return extraerLong(valor);
    }

    private Long extraerLong(Object valor) {
        if (valor == null) return null;
        if (valor instanceof Number num) return num.longValue();
        try {
            return Long.parseLong(valor.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private Integer extraerEntero(Object valor) {
        if (valor == null) return null;
        if (valor instanceof Number num) return num.intValue();
        try {
            return Integer.parseInt(valor.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private Double extraerDouble(Object valor) {
        if (valor == null) return null;
        if (valor instanceof Number num) return num.doubleValue();
        try {
            return Double.parseDouble(valor.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}