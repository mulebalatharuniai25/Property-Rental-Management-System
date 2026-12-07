package com.example.backend.repository;
import com.example.backend.entity.Lease;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
public interface LeaseRepository extends JpaRepository<Lease, Long> {
    boolean existsByRentalUnitUnitId(Long unitId);
    boolean existsByTenantTenantId(Long tenantId);

    @Query("SELECT l FROM Lease l WHERE l.rentalUnit.unitId = :unitId AND l.leaseStatus = 'Active' AND l.startDate <= :endDate AND l.endDate >= :startDate")
    List<Lease> findOverlappingActiveLeases(@Param("unitId") Long unitId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
