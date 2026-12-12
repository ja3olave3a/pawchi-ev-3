package com.pawchi.pawchi.service;

import com.pawchi.pawchi.dto.ProductoResponse;
import com.pawchi.pawchi.dto.ColeccionResponse;
import com.pawchi.pawchi.model.Imagen;
import com.pawchi.pawchi.model.Producto;
import com.pawchi.pawchi.repository.ImagenRepository;
import com.pawchi.pawchi.repository.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import com.pawchi.pawchi.dto.ProductoRequest;
import com.pawchi.pawchi.model.Coleccion;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    public ProductoResponse crear(ProductoRequest datos, Coleccion coleccion) {
        Producto producto = new Producto();
        copiarDatos(producto, datos, coleccion);
        Producto guardado = productoRepository.save(producto);
        guardarImagen(guardado, datos.imagen());
        return aRespuesta(guardado);
    }

    @Transactional
    public Optional<ProductoResponse> actualizar(Long id, ProductoRequest datos, Coleccion coleccion) {
        return productoRepository.findById(id).map(producto -> {
            copiarDatos(producto, datos, coleccion);
            Producto guardado = productoRepository.save(producto);
            guardarImagen(guardado, datos.imagen());
            return aRespuesta(guardado);
        });
    }

    // Las imágenes se borran primero porque la tabla imagen apunta al producto (clave foránea).
    @Transactional
    public boolean eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            return false;
        }
        imagenRepository.deleteAll(imagenRepository.findByProducto_IdOrderByIdAsc(id));
        imagenRepository.flush();
        productoRepository.deleteById(id);
        return true;
    }

    private void copiarDatos(Producto producto, ProductoRequest datos, Coleccion coleccion) {
        producto.setCodigo(textoONulo(datos.codigo()));
        producto.setNombre(datos.nombre().trim());
        producto.setDescripcion(datos.descripcion());
        producto.setPrecio(datos.precio());
        producto.setStock(datos.stock());
        producto.setStockCritico(datos.stockCritico());
        producto.setColeccion(coleccion);
    }

    // imagen == null  -> no vino en el body: no se toca la imagen que ya tiene
    // imagen == ""    -> vino vacía: se borran las imágenes del producto
    // imagen == "url" -> se actualiza la primera imagen, o se crea si no tenía
    private void guardarImagen(Producto producto, String url) {
        if (url == null) {
            return;
        }
        String limpia = url.trim();
        List<Imagen> existentes = imagenRepository.findByProducto_IdOrderByIdAsc(producto.getId());
        if (limpia.isEmpty()) {
            imagenRepository.deleteAll(existentes);
            return;
        }
        Imagen imagen = existentes.isEmpty() ? new Imagen() : existentes.get(0);
        imagen.setUrl(limpia);
        imagen.setProducto(producto);
        imagenRepository.save(imagen);
    }

    private ProductoResponse aRespuesta(Producto producto) {
        Map<Long, String> imagenesPorProducto = obtenerImagenes(List.of(producto));
        return toResponse(producto, imagenesPorProducto.get(producto.getId()));
    }

    private String textoONulo(String texto) {   
        if (texto == null || texto.isBlank()) {
            return null;
        }
        return texto.trim();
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
                producto.getCodigo(),    
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getStock(),
                producto.getStockCritico(),
                imagen,
                coleccion
        );
    }
}
