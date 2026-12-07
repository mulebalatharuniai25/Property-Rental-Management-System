package com.example.backend.repository;
import com.example.backend.entity.RentalUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface RentalUnitRepository extends JpaRepository<RentalUnit, Long> {
    List<RentalUnit> findByPropertyPropertyId(Long propertyId);
}
