package com.example.backend.service;
import com.example.backend.entity.Lease;
import com.example.backend.entity.RentalUnit;
import com.example.backend.entity.Tenant;
import com.example.backend.repository.LeaseRepository;
import com.example.backend.repository.RentalUnitRepository;
import com.example.backend.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class LeaseService {
    private final LeaseRepository leaseRepo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;

    public LeaseService(LeaseRepository leaseRepo, RentalUnitRepository unitRepo, TenantRepository tenantRepo) {
        this.leaseRepo = leaseRepo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
    }
    public List<Lease> getAll() { return leaseRepo.findAll(); }
    public Lease getById(Long id) { return leaseRepo.findById(id).orElseThrow(() -> new RuntimeException("Lease not found")); }

    @Transactional
    public Lease create(Lease lease) {
        if (lease.getEndDate().isBefore(lease.getStartDate())) {
            throw new RuntimeException("Lease end date must be after start date.");
        }
        RentalUnit unit = unitRepo.findById(lease.getRentalUnit().getUnitId())
            .orElseThrow(() -> new RuntimeException("Rental Unit not found"));
        Tenant tenant = tenantRepo.findById(lease.getTenant().getTenantId())
            .orElseThrow(() -> new RuntimeException("Tenant not found"));

        if (!leaseRepo.findOverlappingActiveLeases(unit.getUnitId(), lease.getStartDate(), lease.getEndDate()).isEmpty()) {
            throw new RuntimeException("Overlapping active lease exists for this unit during the selected dates.");
        }

        lease.setRentalUnit(unit);
        lease.setTenant(tenant);
        if (lease.getLeaseStatus() == null) lease.setLeaseStatus("Active");

        if ("Active".equalsIgnoreCase(lease.getLeaseStatus())) {
            unit.setUnitStatus("Occupied");
            unitRepo.save(unit);
        }
        return leaseRepo.save(lease);
    }

    @Transactional
    public Lease update(Long id, Lease l) {
        Lease existing = getById(id);
        if (l.getEndDate().isBefore(l.getStartDate())) {
            throw new RuntimeException("Lease end date must be after start date.");
        }
        existing.setLeaseNumber(l.getLeaseNumber());
        existing.setStartDate(l.getStartDate());
        existing.setEndDate(l.getEndDate());
        existing.setMonthlyRent(l.getMonthlyRent());
        existing.setDepositAmount(l.getDepositAmount());
        existing.setLeaseStatus(l.getLeaseStatus());

        RentalUnit unit = existing.getRentalUnit();
        if ("Active".equalsIgnoreCase(l.getLeaseStatus())) {
            unit.setUnitStatus("Occupied");
        } else {
            unit.setUnitStatus("Vacant");
        }
        unitRepo.save(unit);
        return leaseRepo.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Lease existing = getById(id);
        RentalUnit unit = existing.getRentalUnit();
        unit.setUnitStatus("Vacant");
        unitRepo.save(unit);
        leaseRepo.deleteById(id);
    }
}
