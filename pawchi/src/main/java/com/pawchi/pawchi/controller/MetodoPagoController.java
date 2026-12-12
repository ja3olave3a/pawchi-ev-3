package com.pawchi.pawchi.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pawchi.pawchi.model.MetodoPago;
import com.pawchi.pawchi.repository.MetodoPagoRepository;

@RestController
@RequestMapping("/api/v1/metodos-pago")
@CrossOrigin(origins = "*")
public class MetodoPagoController {

    private final MetodoPagoRepository metodoPagoRepository;

    public MetodoPagoController(MetodoPagoRepository metodoPagoRepository) {
        this.metodoPagoRepository = metodoPagoRepository;
    }

    @GetMapping
    public List<MetodoPago> listar() {
        return metodoPagoRepository.findAllByOrderByIdAsc().stream()
                .collect(Collectors.toMap(
                        metodo -> metodo.getNombre().trim().toLowerCase(Locale.ROOT),
                        Function.identity(),
                        (primero, repetido) -> primero,
                        LinkedHashMap::new
                ))
                .values()
                .stream()
                .toList();
    }
}