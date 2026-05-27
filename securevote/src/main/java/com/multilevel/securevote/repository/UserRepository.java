package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByAadharNo(String aadharNo);
    boolean existsByPanNo(String panNo);
    Optional<User> findByEmail(String email);
    Optional<User> findByResetPasswordTokenAndResetPasswordExpireAfter(
            String token,
            LocalDateTime time
    );
    long countByConstituency_Parent_Id(Integer stateId);
    long countByConstituency_Id(Integer constituencyId);
}
