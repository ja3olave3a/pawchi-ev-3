package com.pawchi.pawchi.service;

import com.pawchi.pawchi.dto.ProductoResponse;
import com.pawchi.pawchi.dto.ColeccionResponse;
import com.pawchi.pawchi.model.Imagen;
import com.pawchi.pawchi.model.Producto;
import com.pawchi.pawchi.repository.ImagenRepository;
import com.pawchi.pawchi.repository.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ProductoService {
    private final ProductoRepository productoRepository;
    private final ImagenRepository imagenRepository;

    public ProductoService(ProductoRepository productoRepository, ImagenRepository imagenRepository) {
        this.productoRepository = productoRepository;
        this.imagenRepository = imagenRepository;
    }

    public List<ProductoResponse> listarProductos() {
        List<Producto> productos = productoRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
        Map<Long, String> imagenesPorProducto = obtenerImagenes(productos);

        return productos.stream()
                .map(producto -> toResponse(producto, imagenesPorProducto.get(producto.getId())))
                .toList();
    }

    public Optional<ProductoResponse> buscarProductoPorId(Long id) {
        return productoRepository.findById(id)
                .map(producto -> {
                    Map<Long, String> imagenesPorProducto = obtenerImagenes(List.of(producto));
                    return toResponse(producto, imagenesPorProducto.get(producto.getId()));
                });
    }

    private Map<Long, String> obtenerImagenes(List<Producto> productos) {
        if (productos.isEmpty()) {
            return Map.of();
        }
        List<Long> productoIds = productos.stream()
                .map(Producto::getId)
                .toList();
        Map<Long, String> imagenesPorProducto = new LinkedHashMap<>();

        for (Imagen imagen : imagenRepository.findByProducto_IdInOrderByIdAsc(productoIds)) {
            imagenesPorProducto.putIfAbsent(imagen.getProducto().getId(), imagen.getUrl());
        }

        return imagenesPorProducto;
    }

    private ProductoResponse toResponse(Producto producto, String imagen) {
        ColeccionResponse coleccion = producto.getColeccion() == null
                ? null
                : new ColeccionResponse(
                        producto.getColeccion().getId(),
                        producto.getColeccion().getNombre(),
                        producto.getColeccion().getDescripcion()
                );

        return new ProductoResponse(
                producto.getId(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getStock(),
                imagen,
                coleccion
        );
    }
}
