package com.pawchi.pawchi.controller;

import com.pawchi.pawchi.dto.AuthResponse;
import com.pawchi.pawchi.dto.UsuarioResponse;
import com.pawchi.pawchi.model.Rol;
import com.pawchi.pawchi.model.Usuario;
import com.pawchi.pawchi.repository.RolRepository;
import com.pawchi.pawchi.repository.UsuarioRepository;
import com.pawchi.pawchi.service.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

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