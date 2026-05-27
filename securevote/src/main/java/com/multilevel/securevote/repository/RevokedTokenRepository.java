package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.RevokedToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.NativeQuery;
import org.springframework.stereotype.Repository;

@Repository
public interface RevokedTokenRepository extends JpaRepository<RevokedToken, Integer> {
    boolean existsByToken(String token);
}
