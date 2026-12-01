package com.portafolio_manager.backend.infrastructure.persistence.visit;

import com.portafolio_manager.backend.application.port.out.visit.VisitRepositoryPort;
import com.portafolio_manager.backend.domain.visit.Visit;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;

/**
 * One plain INSERT per visit (HT015): no entity, no persistence context and no transaction around it,
 * so the connection goes back to the pool as soon as the row is written. A visit is never read back
 * here: the statistics count the table directly.
 */
@Component
class VisitPersistenceAdapter implements VisitRepositoryPort {

    private static final String INSERT = """
            INSERT INTO visits (visited_at, anonymized_ip, browser, operating_system, device, country, project_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """;

    private final JdbcTemplate jdbcTemplate;

    VisitPersistenceAdapter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void save(Visit visit) {
        jdbcTemplate.update(INSERT,
                Timestamp.from(visit.visitedAt()),
                visit.anonymizedIp(),
                visit.agent().browser(),
                visit.agent().operatingSystem(),
                visit.agent().device(),
                visit.country(),
                visit.projectId());
    }
}
