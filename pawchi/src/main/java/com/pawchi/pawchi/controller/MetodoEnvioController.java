package com.pawchi.pawchi.controller;

import com.pawchi.pawchi.model.MetodoEnvio;
import com.pawchi.pawchi.repository.MetodoEnvioRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Locale;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/v1/metodos-envio")
@CrossOrigin(origins = "*")
public class MetodoEnvioController {

    private final MetodoEnvioRepository metodoEnvioRepository;

    public MetodoEnvioController(MetodoEnvioRepository metodoEnvioRepository) {
        this.metodoEnvioRepository = metodoEnvioRepository;
    }

    @GetMapping
    public List<MetodoEnvio> listar() {
        return metodoEnvioRepository.findAllByOrderByIdAsc().stream()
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