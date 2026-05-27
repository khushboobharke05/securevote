package com.multilevel.securevote.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

@Configuration
public class VoteTableSecurityInitializer {

    @Bean
    ApplicationRunner voteTableSecurityRunner(JdbcTemplate jdbcTemplate) {
        return args -> {
            ensureSecurityColumns(jdbcTemplate);
            dropImmutabilityTriggers(jdbcTemplate);
            dropLegacyPlaintextColumns(jdbcTemplate);
            createImmutabilityTriggers(jdbcTemplate);
        };
    }

    private void ensureSecurityColumns(JdbcTemplate jdbcTemplate) {
        if (!columnExists(jdbcTemplate, "vote", "voter_election_hash")) {
            jdbcTemplate.execute("ALTER TABLE vote ADD COLUMN voter_election_hash VARCHAR(64) NULL");
        }
        if (!columnExists(jdbcTemplate, "vote", "encrypted_payload")) {
            jdbcTemplate.execute("ALTER TABLE vote ADD COLUMN encrypted_payload TEXT NULL");
        }
        if (!columnExists(jdbcTemplate, "vote", "record_signature")) {
            jdbcTemplate.execute("ALTER TABLE vote ADD COLUMN record_signature VARCHAR(64) NULL");
        }
        ensureUniqueIndex(jdbcTemplate, "vote", "uk_vote_voter_election_hash", "voter_election_hash");
    }

    private void dropLegacyPlaintextColumns(JdbcTemplate jdbcTemplate) {
        dropColumnWithForeignKeys(jdbcTemplate, "vote", "user_id");
        dropColumnWithForeignKeys(jdbcTemplate, "vote", "candidate_id");
    }

    private void dropColumnWithForeignKeys(JdbcTemplate jdbcTemplate, String tableName, String columnName) {
        if (!columnExists(jdbcTemplate, tableName, columnName)) {
            return;
        }

        List<String> foreignKeys = jdbcTemplate.query("""
                SELECT constraint_name
                FROM information_schema.key_column_usage
                WHERE table_schema = DATABASE()
                  AND table_name = ?
                  AND column_name = ?
                  AND referenced_table_name IS NOT NULL
                """, (rs, rowNum) -> rs.getString("constraint_name"), tableName, columnName);

        for (String foreignKey : foreignKeys) {
            jdbcTemplate.execute("ALTER TABLE " + tableName + " DROP FOREIGN KEY " + foreignKey);
        }

        jdbcTemplate.execute("ALTER TABLE " + tableName + " DROP COLUMN " + columnName);
    }

    private boolean columnExists(JdbcTemplate jdbcTemplate, String tableName, String columnName) {
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = DATABASE()
                  AND table_name = ?
                  AND column_name = ?
                """, Integer.class, tableName, columnName);
        return count != null && count > 0;
    }

    private void dropImmutabilityTriggers(JdbcTemplate jdbcTemplate) {
        jdbcTemplate.execute("DROP TRIGGER IF EXISTS vote_no_update");
        jdbcTemplate.execute("DROP TRIGGER IF EXISTS vote_no_delete");
    }

    private void createImmutabilityTriggers(JdbcTemplate jdbcTemplate) {
        jdbcTemplate.execute("""
                CREATE TRIGGER vote_no_update
                BEFORE UPDATE ON vote
                FOR EACH ROW
                BEGIN
                    SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'vote rows are immutable';
                END
                """);
        jdbcTemplate.execute("""
                CREATE TRIGGER vote_no_delete
                BEFORE DELETE ON vote
                FOR EACH ROW
                BEGIN
                    SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'vote rows cannot be deleted';
                END
                """);
    }

    private void ensureUniqueIndex(JdbcTemplate jdbcTemplate, String tableName, String indexName, String columnName) {
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*)
                FROM information_schema.statistics
                WHERE table_schema = DATABASE()
                  AND table_name = ?
                  AND index_name = ?
                """, Integer.class, tableName, indexName);
        if (count != null && count == 0) {
            jdbcTemplate.execute("ALTER TABLE " + tableName + " ADD CONSTRAINT " + indexName + " UNIQUE (" + columnName + ")");
        }
    }
}
