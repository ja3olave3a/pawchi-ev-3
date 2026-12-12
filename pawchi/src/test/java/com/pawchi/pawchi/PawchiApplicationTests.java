package com.pawchi.pawchi;

import javax.sql.DataSource;

import static org.hamcrest.Matchers.hasSize;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.core.io.ClassPathResource;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawchi.pawchi.model.Usuario;
import com.pawchi.pawchi.repository.RolRepository;
import com.pawchi.pawchi.repository.UsuarioRepository;
import com.pawchi.pawchi.service.DemoAccountSeeder;
import com.pawchi.pawchi.service.TokenService;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:pawchi-test;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class PawchiApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private DataSource dataSource;

	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private RolRepository rolRepository;

	@Autowired
	private TokenService tokenService;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private DemoAccountSeeder demoAccountSeeder;

	@Test
	void contextLoads() {
	}

	@Test
	void cuentasDemoSeCreanConClavesCifradasYLaCargaEsIdempotente() throws Exception {
		demoAccountSeeder.run(new DefaultApplicationArguments());

		assertCuentaDemo("admin@pawchi.cl", "Admin123!", "ADMIN");
		assertCuentaDemo("vendedor@pawchi.cl", "Vende123!", "VENDEDOR");
		assertLoginDemo("admin@pawchi.cl", "Admin123!", "ADMIN");
		assertLoginDemo("vendedor@pawchi.cl", "Vende123!", "VENDEDOR");
		Assertions.assertEquals(1, usuarioRepository.findAll().stream()
				.filter(usuario -> usuario.getEmail().equalsIgnoreCase("admin@pawchi.cl"))
				.count());
		Assertions.assertEquals(1, usuarioRepository.findAll().stream()
				.filter(usuario -> usuario.getEmail().equalsIgnoreCase("vendedor@pawchi.cl"))
				.count());
	}

	@Test
	void vendedorPuedeConsultarOrdenesPeroNoGestionarUsuarios() throws Exception {
		String tokenVendedor = crearTokenParaRol("vendedor-permisos@pawchi.cl", "VENDEDOR");

		mockMvc.perform(get("/api/v1/ventas")
						.header("Authorization", "Bearer " + tokenVendedor))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/v1/usuarios")
						.header("Authorization", "Bearer " + tokenVendedor))
				.andExpect(status().isForbidden());
	}

	@Test
	void listarProductosDevuelveProductosDeLaBaseDeDatos() throws Exception {
		mockMvc.perform(get("/api/v1/productos"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(3)))
				.andExpect(jsonPath("$[0].nombre").value("Lineup Everyday Chaos"))
				.andExpect(jsonPath("$[0].precio").value(39990.0))
				.andExpect(jsonPath("$[0].coleccion.nombre").value("Pawchi Serie 1"))
				.andExpect(jsonPath("$[1].nombre").value("Fantasy Pups"))
				.andExpect(jsonPath("$[1].imagen").value("/images/blindbox-fantasy-pups.png"))
				.andExpect(jsonPath("$[2].nombre").value("Foodies"))
				.andExpect(jsonPath("$[2].imagen").value("/images/blindbox-foodies.png"));
	}

	@Test
	void buscarProductoDevuelveImagenYColeccion() throws Exception {
		mockMvc.perform(get("/api/v1/productos/1"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nombre").value("Lineup Everyday Chaos"))
				.andExpect(jsonPath("$.coleccion.nombre").value("Pawchi Serie 1"));
	}

	@Test
	void consultasDeCatalogoYOpcionesDeCompraSonPublicas() throws Exception {
		mockMvc.perform(get("/api/v1/colecciones")).andExpect(status().isOk());
		mockMvc.perform(get("/api/v1/metodos-pago")).andExpect(status().isOk());
		mockMvc.perform(get("/api/v1/metodos-envio")).andExpect(status().isOk());
		mockMvc.perform(get("/api/v1/roles")).andExpect(status().isOk());
	}

	@Test
	void rolesSeDevuelvenSinDuplicadosIgnorandoMayusculasYEspacios() throws Exception {
		jdbcTemplate.update("INSERT INTO rol (nombre) VALUES ('ADMIN')");
		jdbcTemplate.update("INSERT INTO rol (nombre) VALUES (' vendedor ')");

		mockMvc.perform(get("/api/v1/roles"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(3)))
				.andExpect(jsonPath("$[0].nombre").value("ADMIN"))
				.andExpect(jsonPath("$[1].nombre").value("CLIENTE"))
				.andExpect(jsonPath("$[2].nombre").value("VENDEDOR"));
	}

	@Test
	void metodosPagoYEnvioSeDevuelvenSinOpcionesDuplicadas() throws Exception {
		jdbcTemplate.update("INSERT INTO metodo_pago (nombre) VALUES ('Debito')");
		jdbcTemplate.update("INSERT INTO metodo_pago (nombre) VALUES (' debito ')");
		jdbcTemplate.update("INSERT INTO metodo_envio (nombre) VALUES ('Retiro en tienda')");
		jdbcTemplate.update("INSERT INTO metodo_envio (nombre) VALUES (' retiro en tienda ')");

		mockMvc.perform(get("/api/v1/metodos-pago"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(3)))
				.andExpect(jsonPath("$[0].nombre").value("Debito"))
				.andExpect(jsonPath("$[1].nombre").value("Credito"))
				.andExpect(jsonPath("$[2].nombre").value("Transferencia"));

		mockMvc.perform(get("/api/v1/metodos-envio"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(2)))
				.andExpect(jsonPath("$[0].nombre").value("Retiro en tienda"))
				.andExpect(jsonPath("$[1].nombre").value("Envio a domicilio"));
	}

	@Test
	void cargarDatosInicialesNuevamenteNoDuplicaProductos() throws Exception {
		Integer pagosAntes = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM metodo_pago", Integer.class);
		Integer enviosAntes = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM metodo_envio", Integer.class);
		Integer productosAntes = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM producto", Integer.class);
		try (var connection = dataSource.getConnection()) {
			ScriptUtils.executeSqlScript(connection, new ClassPathResource("data.sql"));
		}

		Integer cantidad = jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM producto WHERE nombre = ?",
				Integer.class,
				"Lineup Everyday Chaos"
		);
		Integer pagosDespues = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM metodo_pago", Integer.class);
		Integer enviosDespues = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM metodo_envio", Integer.class);
		Integer productosDespues = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM producto", Integer.class);

		Assertions.assertEquals(1, cantidad);
		Assertions.assertEquals(pagosAntes, pagosDespues);
		Assertions.assertEquals(enviosAntes, enviosDespues);
		Assertions.assertEquals(productosAntes, productosDespues);
	}

	@Test
	void migrarCatalogoEnBaseExistenteYRespetarEliminacionesPosteriores() throws Exception {
		jdbcTemplate.update("DELETE FROM imagen WHERE producto_id = (SELECT MIN(id) FROM producto WHERE nombre = 'Foodies')");
		jdbcTemplate.update("DELETE FROM producto WHERE nombre = 'Foodies'");
		jdbcTemplate.update("DELETE FROM catalogo_demo_seed WHERE id = 1");

		try (var connection = dataSource.getConnection()) {
			ScriptUtils.executeSqlScript(connection, new ClassPathResource("data.sql"));
		}

		Assertions.assertTrue(jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM producto WHERE nombre = 'Foodies'",
				Integer.class
		) > 0);
		Assertions.assertEquals(1, jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM imagen WHERE producto_id = (SELECT MIN(id) FROM producto WHERE nombre = 'Foodies')",
				Integer.class
		));

		jdbcTemplate.update("DELETE FROM imagen WHERE producto_id = (SELECT MIN(id) FROM producto WHERE nombre = 'Foodies')");
		jdbcTemplate.update("DELETE FROM producto WHERE nombre = 'Foodies'");
		try (var connection = dataSource.getConnection()) {
			ScriptUtils.executeSqlScript(connection, new ClassPathResource("data.sql"));
		}

		Assertions.assertEquals(0, jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM producto WHERE nombre = 'Foodies'",
				Integer.class
		));

		jdbcTemplate.update("DELETE FROM catalogo_demo_seed WHERE id = 1");
		try (var connection = dataSource.getConnection()) {
			ScriptUtils.executeSqlScript(connection, new ClassPathResource("data.sql"));
		}
	}

	@Test
	void loginDevuelveJwtCompatibleConElFrontendYNoExponePassword() throws Exception {
		Long rolId = jdbcTemplate.queryForObject(
				"SELECT MIN(id) FROM rol WHERE nombre = 'CLIENTE'",
				Long.class
		);
		jdbcTemplate.update(
				"INSERT INTO usuario (nombre, email, password, rol_id) VALUES (?, ?, ?, ?)",
				"Ana de Prueba",
				"ana-token@pawchi.cl",
				"clave123",
				rolId
		);

		String token = mockMvc.perform(post("/api/v1/auth/login")
						.contentType(APPLICATION_JSON)
						.content("""
								{"email":"ana-token@pawchi.cl","password":"clave123"}
								"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.usuario.nombre").value("Ana de Prueba"))
				.andExpect(jsonPath("$.usuario.rol").value("CLIENTE"))
				.andExpect(jsonPath("$.usuario.password").doesNotExist())
				.andExpect(jsonPath("$.token").isString())
				.andReturn()
				.getResponse()
				.getContentAsString();
		String jwt = new com.fasterxml.jackson.databind.ObjectMapper()
				.readTree(token)
				.get("token")
				.asText();

		Assertions.assertEquals(3, jwt.split("\\.").length);
		String claveMigrada = jdbcTemplate.queryForObject(
				"SELECT password FROM usuario WHERE email = ?",
				String.class,
				"ana-token@pawchi.cl"
		);
		Assertions.assertNotEquals("clave123", claveMigrada);
		Assertions.assertTrue(passwordEncoder.matches("clave123", claveMigrada));

		mockMvc.perform(post("/api/v1/auth/refresh")
						.header("Authorization", "Bearer " + jwt))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isString())
				.andExpect(jsonPath("$.usuario.rol").value("CLIENTE"))
				.andExpect(jsonPath("$.usuario.password").doesNotExist());
	}

	@Test
	void refreshRechazaTokenInvalido() throws Exception {
		mockMvc.perform(post("/api/v1/auth/refresh")
						.header("Authorization", "Bearer token-invalido"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void registroEmiteJwtYAsignaRolCliente() throws Exception {
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Cliente Nuevo","email":"cliente-token@pawchi.cl","password":"clave123"}
								"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.token").isString())
				.andExpect(jsonPath("$.usuario.rol").value("CLIENTE"))
				.andExpect(jsonPath("$.usuario.password").doesNotExist());

		String claveGuardada = jdbcTemplate.queryForObject(
				"SELECT password FROM usuario WHERE email = ?",
				String.class,
				"cliente-token@pawchi.cl"
		);
		Assertions.assertNotEquals("clave123", claveGuardada);
		Assertions.assertTrue(passwordEncoder.matches("clave123", claveGuardada));
	}

	@Test
	void loginYRegistroRechazanCorreosConFormatoInvalido() throws Exception {
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Correo inválido","email":"persona@","password":"clave123"}
								"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.mensaje").value("Complete nombre, correo válido y contraseña"));

		mockMvc.perform(post("/api/v1/auth/login")
						.contentType(APPLICATION_JSON)
						.content("""
								{"email":"persona@","password":"clave123"}
								"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.mensaje").value("Debe ingresar un correo válido y una contraseña"));
	}

	@Test
	void registroFuncionaCuandoLaBaseTieneRolesClienteDuplicados() throws Exception {
		jdbcTemplate.update("INSERT INTO rol (nombre) VALUES ('CLIENTE')");
		Long rolClienteMasAntiguo = jdbcTemplate.queryForObject(
				"SELECT MIN(id) FROM rol WHERE nombre = 'CLIENTE'",
				Long.class
		);

		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Registro con roles repetidos","email":"roles-duplicados@pawchi.cl","password":"clave123"}
								"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.usuario.rol").value("CLIENTE"));

		Long rolAsignado = jdbcTemplate.queryForObject(
				"SELECT rol_id FROM usuario WHERE email = ?",
				Long.class,
				"roles-duplicados@pawchi.cl"
		);
		Assertions.assertEquals(rolClienteMasAntiguo, rolAsignado);
	}

	@Test
	void gestionarUsuariosRequiereRolAdmin() throws Exception {
		mockMvc.perform(get("/api/v1/usuarios"))
				.andExpect(status().isUnauthorized());

		String tokenCliente = crearTokenParaRol("cliente-permisos@pawchi.cl", "CLIENTE");
		mockMvc.perform(get("/api/v1/usuarios")
						.header("Authorization", "Bearer " + tokenCliente))
				.andExpect(status().isForbidden());

		String tokenAdmin = crearTokenParaRol("admin-permisos@pawchi.cl", "ADMIN");
		mockMvc.perform(get("/api/v1/usuarios")
						.header("Authorization", "Bearer " + tokenAdmin))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].password").doesNotExist());
	}

	@Test
	void crudDeProductosAceptaSoloAdmin() throws Exception {
		Long coleccionId = jdbcTemplate.queryForObject(
				"SELECT id FROM coleccion WHERE nombre = 'Pawchi Serie 1'",
				Long.class
		);
		String productoJson = """
				{"nombre":"Producto de integración","descripcion":"Prueba REST","precio":1500,"stock":4,"coleccion":{"id":%d}}
				""".formatted(coleccionId);

		mockMvc.perform(post("/api/v1/productos")
						.contentType(APPLICATION_JSON)
						.content(productoJson))
				.andExpect(status().isUnauthorized());

		String tokenCliente = crearTokenParaRol("cliente-crud@pawchi.cl", "CLIENTE");
		mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenCliente)
						.contentType(APPLICATION_JSON)
						.content(productoJson))
				.andExpect(status().isForbidden());

		String tokenAdmin = crearTokenParaRol("admin-crud@pawchi.cl", "ADMIN");
		String respuestaCreacion = mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(productoJson))
				.andExpect(status().isOk())
				.andReturn()
				.getResponse()
				.getContentAsString();
		Long productoId = new com.fasterxml.jackson.databind.ObjectMapper()
				.readTree(respuestaCreacion)
				.get("id")
				.asLong();

		mockMvc.perform(put("/api/v1/productos/" + productoId)
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(productoJson.replace("Producto de integración", "Producto actualizado")))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nombre").value("Producto actualizado"));

		mockMvc.perform(delete("/api/v1/productos/" + productoId)
						.header("Authorization", "Bearer " + tokenAdmin))
				.andExpect(status().isNoContent());
	}

	@Test
	void crearVentaRequiereSesionYAsociaVentaAlUsuarioAutenticado() throws Exception {
		mockMvc.perform(post("/api/v1/ventas")
						.contentType(APPLICATION_JSON)
						.content("{}"))
				.andExpect(status().isUnauthorized());

		jdbcTemplate.update("INSERT INTO estado (nombre) VALUES ('PENDIENTE')");
		jdbcTemplate.update("INSERT INTO estado (nombre) VALUES ('pendiente')");
		Usuario cliente = crearUsuario("cliente-compra@pawchi.cl", "CLIENTE");
		Usuario otroUsuario = crearUsuario("otro-cliente@pawchi.cl", "CLIENTE");
		String tokenCliente = tokenService.crearToken(cliente);
		Long metodoPagoId = jdbcTemplate.queryForObject(
				"SELECT id FROM metodo_pago ORDER BY id LIMIT 1",
				Long.class
		);
		Long metodoEnvioId = jdbcTemplate.queryForObject(
				"SELECT id FROM metodo_envio ORDER BY id LIMIT 1",
				Long.class
		);

		mockMvc.perform(post("/api/v1/ventas")
						.header("Authorization", "Bearer " + tokenCliente)
						.contentType(APPLICATION_JSON)
						.content("""
								{"usuarioId":%d,"metodoPagoId":%d,"metodoEnvioId":%d,"detalles":[]}
								""".formatted(otroUsuario.getId(), metodoPagoId, metodoEnvioId)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.usuario.id").value(cliente.getId()))
				.andExpect(jsonPath("$.usuario.password").doesNotExist());
	}

	@Test
	void crearVentaGuardaDireccionYComunaDelCheckout() throws Exception {
		String token = crearTokenParaRol("cliente-direccion@pawchi.cl", "CLIENTE");
		Long metodoPagoId = jdbcTemplate.queryForObject("SELECT id FROM metodo_pago ORDER BY id LIMIT 1", Long.class);
		Long metodoEnvioId = jdbcTemplate.queryForObject("SELECT id FROM metodo_envio ORDER BY id LIMIT 1", Long.class);

		mockMvc.perform(post("/api/v1/ventas")
						.header("Authorization", "Bearer " + token)
						.contentType(APPLICATION_JSON)
						.content("""
								{"metodoPagoId":%d,"metodoEnvioId":%d,"direccion":"  Av. Siempre Viva 123  ","comunaId":1001,"detalles":[]}
								""".formatted(metodoPagoId, metodoEnvioId)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.direccion").value("Av. Siempre Viva 123"))
				.andExpect(jsonPath("$.comunaId").value(1001));

		String direccionGuardada = jdbcTemplate.queryForObject(
				"SELECT direccion FROM venta ORDER BY id DESC LIMIT 1", String.class);
		Assertions.assertEquals("Av. Siempre Viva 123", direccionGuardada);
	}

	@Test
	void crearVentaRechazaComunaNoNumericaYDireccionDemasiadoLarga() throws Exception {
		String token = crearTokenParaRol("cliente-direccion-mala@pawchi.cl", "CLIENTE");
		Long metodoPagoId = jdbcTemplate.queryForObject("SELECT id FROM metodo_pago ORDER BY id LIMIT 1", Long.class);
		Long metodoEnvioId = jdbcTemplate.queryForObject("SELECT id FROM metodo_envio ORDER BY id LIMIT 1", Long.class);

		mockMvc.perform(post("/api/v1/ventas")
						.header("Authorization", "Bearer " + token)
						.contentType(APPLICATION_JSON)
						.content("""
								{"metodoPagoId":%d,"metodoEnvioId":%d,"direccion":"Calle 1","comunaId":"abc","detalles":[]}
								""".formatted(metodoPagoId, metodoEnvioId)))
				.andExpect(status().isBadRequest());

		String larga = "x".repeat(301);
		mockMvc.perform(post("/api/v1/ventas")
						.header("Authorization", "Bearer " + token)
						.contentType(APPLICATION_JSON)
						.content("""
								{"metodoPagoId":%d,"metodoEnvioId":%d,"direccion":"%s","comunaId":1001,"detalles":[]}
								""".formatted(metodoPagoId, metodoEnvioId, larga)))
				.andExpect(status().isBadRequest());
	}

	@Test
	void productoGuardaCodigoStockCriticoEImagenYSePuedeActualizarYBorrar() throws Exception {
		Long coleccionId = jdbcTemplate.queryForObject(
				"SELECT id FROM coleccion WHERE nombre = 'Pawchi Serie 1'", Long.class);
		String tokenAdmin = crearTokenParaRol("admin-imagen@pawchi.cl", "ADMIN");
		String plantilla = """
				{"codigo":"%s","nombre":"Producto con imagen","descripcion":"Prueba","precio":1000,"stock":10,
				 "stockCritico":3,"imagen":"%s","coleccion":{"id":%d}}
				""";

		String respuesta = mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-1", "/images/test.png", coleccionId)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.codigo").value("PAW-TEST-1"))
				.andExpect(jsonPath("$.stockCritico").value(3))
				.andExpect(jsonPath("$.imagen").value("/images/test.png"))
				.andReturn().getResponse().getContentAsString();
		Long id = new com.fasterxml.jackson.databind.ObjectMapper().readTree(respuesta).get("id").asLong();

		mockMvc.perform(get("/api/v1/productos/" + id))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.codigo").value("PAW-TEST-1"))
				.andExpect(jsonPath("$.imagen").value("/images/test.png"));

		mockMvc.perform(put("/api/v1/productos/" + id)
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-1", "/images/otra.png", coleccionId)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.imagen").value("/images/otra.png"));
		Assertions.assertEquals(1, jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM imagen WHERE producto_id = ?", Integer.class, id));

		mockMvc.perform(put("/api/v1/productos/" + id)
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-1", "", coleccionId)))
				.andExpect(status().isOk());
		Assertions.assertEquals(0, jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM imagen WHERE producto_id = ?", Integer.class, id));

				mockMvc.perform(put("/api/v1/productos/" + id)
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-1", "/images/final.png", coleccionId)))
				.andExpect(status().isOk());
		mockMvc.perform(delete("/api/v1/productos/" + id)
						.header("Authorization", "Bearer " + tokenAdmin))
				.andExpect(status().isNoContent());
	}

	@Test
	void productoRechazaCodigoRepetidoImagenInvalidaYStockCriticoNegativo() throws Exception {
		Long coleccionId = jdbcTemplate.queryForObject(
				"SELECT id FROM coleccion WHERE nombre = 'Pawchi Serie 1'", Long.class);
		String tokenAdmin = crearTokenParaRol("admin-validacion@pawchi.cl", "ADMIN");
		String plantilla = """
				{"codigo":"%s","nombre":"Producto validado","precio":1000,"stock":10,
				 "stockCritico":%d,"imagen":"%s","coleccion":{"id":%d}}
				""";

		String respuesta = mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-2", 3, "", coleccionId)))
				.andExpect(status().isOk())
				.andReturn().getResponse().getContentAsString();
		Long id = new com.fasterxml.jackson.databind.ObjectMapper().readTree(respuesta).get("id").asLong();

		mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("paw-test-2", 3, "", coleccionId)))
				.andExpect(status().isConflict());

		mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-3", 3, "javascript:alert(1)", coleccionId)))
				.andExpect(status().isBadRequest());

		mockMvc.perform(post("/api/v1/productos")
						.header("Authorization", "Bearer " + tokenAdmin)
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted("PAW-TEST-4", -1, "", coleccionId)))
				.andExpect(status().isBadRequest());

		mockMvc.perform(delete("/api/v1/productos/" + id)
						.header("Authorization", "Bearer " + tokenAdmin))
				.andExpect(status().isNoContent());
	}

	@Test
	void tokenInvalidoNoPermiteAccederARutasProtegidas() throws Exception {
		mockMvc.perform(get("/api/v1/usuarios")
						.header("Authorization", "Bearer token-invalido"))
				.andExpect(status().isUnauthorized());
	}

	private String crearTokenParaRol(String email, String nombreRol) {
		return tokenService.crearToken(crearUsuario(email, nombreRol));
	}

	private Usuario crearUsuario(String email, String nombreRol) {
		Usuario usuario = new Usuario();
		usuario.setNombre("Usuario de prueba");
		usuario.setEmail(email);
		usuario.setPassword("test1234");
		usuario.setRol(rolRepository.findFirstByNombreIgnoreCaseOrderByIdAsc(nombreRol).orElseThrow());
		return usuarioRepository.save(usuario);
	}

	private void assertCuentaDemo(String email, String password, String nombreRol) {
		Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email).orElseThrow();
		Assertions.assertEquals(nombreRol, usuario.getRol().getNombre());
		Assertions.assertNotEquals(password, usuario.getPassword());
		Assertions.assertTrue(passwordEncoder.matches(password, usuario.getPassword()));
	}

	private void assertLoginDemo(String email, String password, String nombreRol) throws Exception {
		mockMvc.perform(post("/api/v1/auth/login")
						.contentType(APPLICATION_JSON)
						.content("""
								{"email":"%s","password":"%s"}
								""".formatted(email, password)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.usuario.rol").value(nombreRol))
				.andExpect(jsonPath("$.token").isString());
	}

	@Test
	void registroGuardaRunFechaRegionComunaYDireccion() throws Exception {
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Ana Perez","email":"datos-completos@pawchi.cl","password":"clave123",
								 "run":"123456785","fechaNacimiento":"1999-05-20","regionId":1000,"comunaId":1001,
								 "direccion":"Av. Siempre Viva 123"}
								"""))
				.andExpect(status().isCreated());

		Usuario guardado = usuarioRepository.findByEmailIgnoreCase("datos-completos@pawchi.cl").orElseThrow();
		Assertions.assertEquals("123456785", guardado.getRun());
		Assertions.assertEquals(java.time.LocalDate.of(1999, 5, 20), guardado.getFechaNacimiento());
		Assertions.assertEquals(1000L, guardado.getRegionId());
		Assertions.assertEquals(1001L, guardado.getComunaId());
		Assertions.assertEquals("Av. Siempre Viva 123", guardado.getDireccion());
	}

	@Test
	void registroAceptaFechaVaciaYGuardaNull() throws Exception {
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Sin Fecha","email":"sin-fecha@pawchi.cl","password":"clave123",
								 "run":"76543216","fechaNacimiento":"","regionId":1000,"comunaId":1001,"direccion":"Calle 1"}
								"""))
				.andExpect(status().isCreated());

		Usuario guardado = usuarioRepository.findByEmailIgnoreCase("sin-fecha@pawchi.cl").orElseThrow();
		Assertions.assertNull(guardado.getFechaNacimiento());
	}

	@Test
	void registroRechazaRunInvalidoYRunRepetido() throws Exception {
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content("""
								{"nombre":"Run Malo","email":"run-malo@pawchi.cl","password":"clave123","run":"123456780"}
								"""))
				.andExpect(status().isBadRequest());

		// 24965432-9 tiene dígito verificador correcto
		String registroValido = """
				{"nombre":"Run Repetido","email":"%s","password":"clave123","run":"249654329"}
				""";
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content(registroValido.formatted("run-uno@pawchi.cl")))
				.andExpect(status().isCreated());
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content(registroValido.formatted("run-dos@pawchi.cl")))
				.andExpect(status().isConflict());
	}

	@Test
	void registroRechazaFechaFuturaYFechaConFormatoInvalido() throws Exception {
		String plantilla = """
				{"nombre":"Fecha Mala","email":"fecha-mala-%d@pawchi.cl","password":"clave123","fechaNacimiento":"%s"}
				""";
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted(1, "2999-01-01")))
				.andExpect(status().isBadRequest());
		mockMvc.perform(post("/api/v1/auth/registro")
						.contentType(APPLICATION_JSON)
						.content(plantilla.formatted(2, "20/05/1999")))
				.andExpect(status().isBadRequest());
	}

}