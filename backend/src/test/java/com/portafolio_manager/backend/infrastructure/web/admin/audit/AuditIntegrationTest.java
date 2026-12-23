package com.portafolio_manager.backend.infrastructure.web.admin.audit;

import com.jayway.jsonpath.JsonPath;
import com.portafolio_manager.backend.application.port.out.auth.PasswordHasherPort;
import com.portafolio_manager.backend.infrastructure.AbstractPostgresIntegrationTest;
import com.portafolio_manager.backend.infrastructure.security.jwt.TestJwt;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.nio.charset.StandardCharsets;
import java.time.Instant;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The audit trail (HU024) against the real schema, driven by the real operations.
 */
@SpringBootTest(properties = TestJwt.SECRET_PROPERTY)
@AutoConfigureMockMvc
class AuditIntegrationTest extends AbstractPostgresIntegrationTest {

    private static final String EMAIL = "audit@portfolio.test";
    private static final String PASSWORD = "Auditoria#1";
    private static final String IP = "203.0.113.9";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordHasherPort passwordHasher;

    @Autowired
    private JwtEncoder jwtEncoder;

    private long userId;
    private long java;

    @BeforeEach
    void createAdministratorAndCatalog() {
        userId = jdbcTemplate.queryForObject(
                "INSERT INTO users (name, email, password_hash) VALUES ('Audit', ?, ?) RETURNING id",
                Long.class, EMAIL, passwordHasher.hash(PASSWORD));
        jdbcTemplate.update("INSERT INTO user_roles SELECT ?, id FROM roles WHERE name = 'ADMIN'", userId);
        java = jdbcTemplate.queryForObject(
                "INSERT INTO technologies (name, category, display_order) VALUES ('Java', 'BACKEND', 1) RETURNING id",
                Long.class);
        jdbcTemplate.update("DELETE FROM audit_log");
    }

    @AfterEach
    void cleanUp() {
        jdbcTemplate.update("DELETE FROM audit_log");
        jdbcTemplate.update("DELETE FROM profiles");
        jdbcTemplate.update("DELETE FROM projects");
        jdbcTemplate.update("DELETE FROM technologies");
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", EMAIL);
    }

    @Test
    void shouldRecordTheCriticalOperationsWithDateUserAndIp() throws Exception {
        login("Wrong#123").andExpect(status().isUnauthorized());
        String token = token(login(PASSWORD).andExpect(status().isOk()));

        String created = mockMvc.perform(post("/api/admin/projects")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP)
                        .contentType(MediaType.APPLICATION_JSON).content(project("Sistema ERP")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(created, "$.id");
        mockMvc.perform(put("/api/admin/projects/" + id)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP)
                        .contentType(MediaType.APPLICATION_JSON).content(project("Sistema ERP Cloud")))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/admin/projects/" + id)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/admin/account/password")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"currentPassword\": \"%s\", \"newPassword\": \"Auditoria#2\" }".formatted(PASSWORD)))
                .andExpect(status().isNoContent());

        // The newest first; the failed login is linked to the account it targeted.
        audit("")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(6))
                .andExpect(jsonPath("$.items[*].action").value(contains("PASSWORD_CHANGED", "PROJECT_DELETED",
                        "PROJECT_UPDATED", "PROJECT_CREATED", "LOGIN_SUCCEEDED", "LOGIN_FAILED")))
                .andExpect(jsonPath("$.items[*].ip").value(everyItem(is(IP))))
                .andExpect(jsonPath("$.items[*].actorEmail").value(everyItem(is(EMAIL))))
                .andExpect(jsonPath("$.items[*].userId").value(everyItem(is((int) userId))))
                .andExpect(jsonPath("$.items[1].targetName").value("Sistema ERP Cloud"))
                .andExpect(jsonPath("$.items[1].targetId").value(id))
                .andExpect(jsonPath("$.items[3].targetName").value("Sistema ERP"))
                .andExpect(jsonPath("$.items[3].targetType").value("PROJECT"));
    }

    @Test
    void shouldRecordEveryChangeOfTheCv() throws Exception {
        String token = token(login(PASSWORD).andExpect(status().isOk()));
        mockMvc.perform(put("/api/admin/profile")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "fullName": "Audit", "headline": "Titular", "about": "Presentación.",
                                  "email": "contacto@example.com", "socialLinks": [] }
                                """))
                .andExpect(status().isOk());
        byte[] pdf = "%PDF-1.4 auditoria".getBytes(StandardCharsets.US_ASCII);
        for (int i = 0; i < 2; i++) { // uploaded, then replaced
            mockMvc.perform(multipart(HttpMethod.PUT, "/api/admin/profile/cv")
                            .file(new MockMultipartFile("file", "CV " + i + ".pdf", "application/pdf", pdf))
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP))
                    .andExpect(status().isOk());
        }
        for (int i = 0; i < 2; i++) { // removed, then nothing left to remove
            mockMvc.perform(delete("/api/admin/profile/cv")
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token).header("X-Real-IP", IP))
                    .andExpect(status().isOk());
        }

        audit("")
                .andExpect(jsonPath("$.items[*].action").value(contains("CV_REMOVED", "CV_UPLOADED", "CV_UPLOADED",
                        "LOGIN_SUCCEEDED")))
                .andExpect(jsonPath("$.items[0].targetType").value("CV"))
                .andExpect(jsonPath("$.items[1].targetName").value("CV 1.pdf"))
                .andExpect(jsonPath("$.items[2].targetName").value("CV 0.pdf"))
                .andExpect(jsonPath("$.items[2].userId").value((int) userId))
                .andExpect(jsonPath("$.items[2].ip").value(IP));
        audit("?action=CV_UPLOADED").andExpect(jsonPath("$.totalItems").value(2));
    }

    @Test
    void shouldFilterAndPageTheTrail() throws Exception {
        for (int i = 0; i < 3; i++) {
            login("Wrong#123").andExpect(status().isUnauthorized());
        }
        login(PASSWORD).andExpect(status().isOk());

        audit("?action=LOGIN_FAILED&size=2")
                .andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.items[*].action").value(everyItem(is("LOGIN_FAILED"))));
        audit("?action=LOGIN_FAILED&size=2&page=1").andExpect(jsonPath("$.items.length()").value(1));
        audit("?size=101").andExpect(status().isBadRequest());
        audit("?action=FORMATTED_DISK").andExpect(status().isBadRequest());
    }

    @Test
    void shouldRecordAFailedLoginForAnUnknownEmail() throws Exception {
        mockMvc.perform(post("/api/auth/login").header("X-Real-IP", IP)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"email\": \"nadie@portfolio.test\", \"password\": \"Wrong#123\" }"))
                .andExpect(status().isUnauthorized());

        audit("")
                .andExpect(jsonPath("$.items[0].action").value("LOGIN_FAILED"))
                .andExpect(jsonPath("$.items[0].actorEmail").value("nadie@portfolio.test"))
                .andExpect(jsonPath("$.items[0].userId").doesNotExist());
    }

    @Test
    void shouldShowTheTrailOnlyToTheAdministrator() throws Exception {
        mockMvc.perform(get("/api/admin/audit")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/audit").header(HttpHeaders.AUTHORIZATION, "Bearer " + TestJwt.token(
                        jwtEncoder, TestJwt.ISSUER, Instant.now().plusSeconds(60), "USER")))
                .andExpect(status().isForbidden());
    }

    private ResultActions login(String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login").header("X-Real-IP", IP)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{ \"email\": \"%s\", \"password\": \"%s\" }".formatted(EMAIL, password)));
    }

    private static String token(ResultActions login) throws Exception {
        return JsonPath.read(login.andReturn().getResponse().getContentAsString(), "$.accessToken");
    }

    private ResultActions audit(String query) throws Exception {
        String admin = TestJwt.token(jwtEncoder, TestJwt.ISSUER, Instant.now().plusSeconds(60), "ADMIN");
        return mockMvc.perform(get("/api/admin/audit" + query).header(HttpHeaders.AUTHORIZATION, "Bearer " + admin));
    }

    private String project(String name) {
        return """
                {
                  "name": "%s",
                  "shortDescription": "Corta",
                  "description": "Completa",
                  "status": "COMPLETED",
                  "displayOrder": 1,
                  "featured": false,
                  "technologyIds": [%d]
                }
                """.formatted(name, java);
    }
}
