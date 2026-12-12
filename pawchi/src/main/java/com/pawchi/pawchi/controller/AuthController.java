package com.pawchi.pawchi.controller;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pawchi.pawchi.dto.AuthResponse;
import com.pawchi.pawchi.dto.UsuarioResponse;
import com.pawchi.pawchi.model.Rol;
import com.pawchi.pawchi.model.Usuario;
import com.pawchi.pawchi.repository.RolRepository;
import com.pawchi.pawchi.repository.UsuarioRepository;
import com.pawchi.pawchi.service.TokenService;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private static final Pattern FORMATO_CORREO = Pattern.compile(
            "^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$",
            Pattern.CASE_INSENSITIVE
    );

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final TokenService tokenService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            TokenService tokenService,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.tokenService = tokenService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || !correoValido(email) || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Debe ingresar un correo válido y una contraseña"));
        }

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (usuario == null || !validarYActualizarClave(usuario, password)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "Correo o contraseña incorrectos"));
        }

        return ResponseEntity.ok(crearRespuesta(usuario));
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registro(@RequestBody Map<String, String> body) {
        String nombre = body.get("nombre");
        String email = body.get("email");
        String password = body.get("password");

        if (nombre == null || nombre.isBlank() || email == null || !correoValido(email)
                || password == null || password.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Complete nombre, correo válido y contraseña"));
        }

        if (usuarioRepository.existsByEmailIgnoreCase(email.trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Ese correo ya está registrado"));
        }

        String run = textoONulo(body.get("run"));
        if (run != null) {
            run = run.toUpperCase(Locale.ROOT);
            if (!runValido(run)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "El RUN no es válido (sin puntos ni guion, con dígito verificador correcto)"));
            }
            if (usuarioRepository.existsByRun(run)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("mensaje", "Ese RUN ya está registrado"));
            }
        }

        LocalDate fechaNacimiento = null;
        String fechaTexto = textoONulo(body.get("fechaNacimiento"));
        if (fechaTexto != null) {
            try {
                fechaNacimiento = LocalDate.parse(fechaTexto); // formato yyyy-MM-dd
            } catch (DateTimeParseException e) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "La fecha de nacimiento debe tener formato yyyy-MM-dd"));
            }
            if (fechaNacimiento.isAfter(LocalDate.now())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "La fecha de nacimiento no puede ser futura"));
            }
        }

        Long regionId = null;
        Long comunaId = null;
        try {
            String regionTexto = textoONulo(body.get("regionId"));
            String comunaTexto = textoONulo(body.get("comunaId"));
            if (regionTexto != null) regionId = Long.parseLong(regionTexto);
            if (comunaTexto != null) comunaId = Long.parseLong(comunaTexto);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "regionId y comunaId deben ser números"));
        }

        String direccion = textoONulo(body.get("direccion"));
        if (direccion != null && direccion.length() > 300) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "La dirección puede tener máximo 300 caracteres"));
        }

        Optional<Rol> rolPorDefecto = rolRepository.findFirstByNombreIgnoreCaseOrderByIdAsc("CLIENTE");
        if (rolPorDefecto.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", "No existe un rol por defecto en la base de datos"));
        }

        Usuario nuevo = new Usuario();
        nuevo.setNombre(nombre.trim());
        nuevo.setEmail(email.trim());
        nuevo.setPassword(passwordEncoder.encode(password));
        nuevo.setRol(rolPorDefecto.get());
        nuevo.setRun(run);
        nuevo.setFechaNacimiento(fechaNacimiento);
        nuevo.setRegionId(regionId);
        nuevo.setComunaId(comunaId);
        nuevo.setDireccion(direccion);

        Usuario guardado = usuarioRepository.save(nuevo);

        return ResponseEntity.status(HttpStatus.CREATED).body(crearRespuesta(guardado));
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "Se requiere un token Bearer válido"));
        }

        Optional<Long> usuarioId = tokenService.obtenerUsuarioId(authorization.substring(7));
        if (usuarioId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "El token es inválido o ha vencido"));
        }

        Optional<Usuario> usuario = usuarioRepository.findById(usuarioId.get());
        if (usuario.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "El usuario del token ya no existe"));
        }
        return ResponseEntity.ok(crearRespuesta(usuario.get()));
    }

    private boolean validarYActualizarClave(Usuario usuario, String password) {
        String claveGuardada = usuario.getPassword();
        if (claveGuardada == null) {
            return false;
        }

        if (esHashBcrypt(claveGuardada)) {
            return passwordEncoder.matches(password, claveGuardada);
        }

        if (!claveGuardada.equals(password)) {
            return false;
        }

        usuario.setPassword(passwordEncoder.encode(password));
        usuarioRepository.save(usuario);
        return true;
    }

    private boolean esHashBcrypt(String clave) {
        return clave.matches("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");
    }

    private String textoONulo(String texto) {
        if (texto == null || texto.isBlank()) {
            return null;
        }
        return texto.trim();
    }

    // RUN sin puntos ni guion (ej: 123456785): 6 a 8 dígitos + dígito verificador (0-9 o K)
    private boolean runValido(String run) {
        if (!run.matches("^[0-9]{6,8}[0-9K]$")) {
            return false;
        }
        String numero = run.substring(0, run.length() - 1);
        char digito = run.charAt(run.length() - 1);
        return calcularDigitoVerificador(numero) == digito;
    }

    // Módulo 11: se multiplica de derecha a izquierda por 2,3,4,5,6,7,2,3...
    private char calcularDigitoVerificador(String numero) {
        int suma = 0;
        int multiplicador = 2;
        for (int i = numero.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(numero.charAt(i)) * multiplicador;
            multiplicador = multiplicador == 7 ? 2 : multiplicador + 1;
        }
        int resto = 11 - (suma % 11);
        if (resto == 11) return '0';
        if (resto == 10) return 'K';
        return (char) ('0' + resto);
    }

    private boolean correoValido(String email) {
        return FORMATO_CORREO.matcher(email.trim()).matches();
    }

    private AuthResponse crearRespuesta(Usuario usuario) {
        UsuarioResponse datosUsuario = new UsuarioResponse(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getEmail(),
                usuario.getRol().getNombre()
        );
        return new AuthResponse(tokenService.crearToken(usuario), datosUsuario);
    }
}