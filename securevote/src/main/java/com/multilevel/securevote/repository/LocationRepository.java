package com.multilevel.securevote.repository;

import com.multilevel.securevote.Enum.LocationType;
import com.multilevel.securevote.model.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.NativeQuery;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocationRepository extends JpaRepository<Location, Integer> {
    List<Location> findByParentId(Integer parentId);
    List<Location> findByType(LocationType type);
    Optional<Location> findByName(String name);
    @NativeQuery("select * from location where parent_id > 1")
    List<Location> findAllConstituencies();
    Optional<Location> findByNameIgnoreCase(String name);
}
