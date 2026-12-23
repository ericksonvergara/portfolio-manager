package com.portafolio_manager.backend.infrastructure.persistence.audit;

import com.portafolio_manager.backend.application.port.out.audit.AuditLogRepositoryPort;
import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditEntry;
import com.portafolio_manager.backend.domain.audit.AuditPage;
import com.portafolio_manager.backend.domain.audit.AuditQuery;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

/**
 * An append-only table written with plain SQL: there is nothing to load or change afterwards.
 */
@Component
class AuditLogPersistenceAdapter implements AuditLogRepositoryPort {

    private static final Logger log = LoggerFactory.getLogger(AuditLogPersistenceAdapter.class);

    private static final RowMapper<AuditEntry> ENTRY = (row, number) -> new AuditEntry(
            row.getLong("id"),
            row.getTimestamp("occurred_at").toInstant(),
            row.getObject("user_id", Long.class),
            row.getString("actor_email"),
            AuditAction.valueOf(row.getString("action")),
            row.getString("target_type"),
            row.getObject("target_id", Long.class),
            row.getString("target_name"),
            row.getString("ip")
    );

    // Constant statements, one per filter: the SQL is never built from strings at runtime.
    private static final String COUNT_ALL = "SELECT COUNT(*) FROM audit_log";
    private static final String COUNT_BY_ACTION = "SELECT COUNT(*) FROM audit_log WHERE action = ?";
    private static final String PAGE_ALL =
            "SELECT * FROM audit_log ORDER BY occurred_at DESC, id DESC LIMIT ? OFFSET ?";
    private static final String PAGE_BY_ACTION =
            "SELECT * FROM audit_log WHERE action = ? ORDER BY occurred_at DESC, id DESC LIMIT ? OFFSET ?";

    private final JdbcTemplate jdbcTemplate;

    AuditLogPersistenceAdapter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void append(AuditEntry entry) {
        try {
            jdbcTemplate.update("""
                    INSERT INTO audit_log (occurred_at, user_id, actor_email, action, target_type, target_id,
                                           target_name, ip)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    Timestamp.from(entry.occurredAt()),
                    entry.userId(),
                    truncate(entry.actorEmail(), 150),
                    entry.action().name(),
                    entry.targetType(),
                    entry.targetId(),
                    truncate(entry.targetName(), 150),
                    truncate(entry.ip(), 45)
            );
        } catch (DataAccessException exception) {
            log.error("Could not record the audit entry {} by {}", entry.action(), entry.actorEmail(), exception);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AuditPage findPage(AuditQuery query) {
        boolean filtered = query.action() != null;
        List<Object> filter = filtered ? List.of(query.action().name()) : List.of();

        Long total = jdbcTemplate.queryForObject(filtered ? COUNT_BY_ACTION : COUNT_ALL, Long.class,
                filter.toArray());
        List<Object> arguments = new ArrayList<>(filter);
        arguments.add(query.size());
        arguments.add((long) query.page() * query.size());
        List<AuditEntry> items = jdbcTemplate.query(filtered ? PAGE_BY_ACTION : PAGE_ALL, ENTRY,
                arguments.toArray());
        return new AuditPage(items, query.page(), query.size(), total == null ? 0 : total);
    }

    private static String truncate(String value, int maxLength) {
        return value == null || value.length() <= maxLength ? value : value.substring(0, maxLength);
    }
}
