package com.example.backend.service;
import com.example.backend.entity.Property;
import com.example.backend.entity.RentalUnit;
import com.example.backend.repository.LeaseRepository;
import com.example.backend.repository.PropertyRepository;
import com.example.backend.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RentalUnitService {
    private final RentalUnitRepository unitRepo;
    private final PropertyRepository propRepo;
    private final LeaseRepository leaseRepo;

    public RentalUnitService(RentalUnitRepository unitRepo, PropertyRepository propRepo, LeaseRepository leaseRepo) {
        this.unitRepo = unitRepo;
        this.propRepo = propRepo;
        this.leaseRepo = leaseRepo;
    }
    public List<RentalUnit> getAll() { return unitRepo.findAll(); }
    public RentalUnit getById(Long id) { return unitRepo.findById(id).orElseThrow(() -> new RuntimeException("Unit not found")); }
    public RentalUnit create(RentalUnit unit) {
        Property prop = propRepo.findById(unit.getProperty().getPropertyId())
            .orElseThrow(() -> new RuntimeException("Valid Property ID is required"));
        unit.setProperty(prop);
        if (unit.getUnitStatus() == null) unit.setUnitStatus("Vacant");
        return unitRepo.save(unit);
    }
    public RentalUnit update(Long id, RentalUnit u) {
        RentalUnit existing = getById(id);
        if (u.getProperty() != null && u.getProperty().getPropertyId() != null) {
            Property prop = propRepo.findById(u.getProperty().getPropertyId())
                .orElseThrow(() -> new RuntimeException("Valid Property ID is required"));
            existing.setProperty(prop);
        }
        existing.setUnitNumber(u.getUnitNumber());
        existing.setFloor(u.getFloor());
        existing.setBedrooms(u.getBedrooms());
        existing.setMonthlyRent(u.getMonthlyRent());
        if (u.getUnitStatus() != null) existing.setUnitStatus(u.getUnitStatus());
        return unitRepo.save(existing);
    }
    public void delete(Long id) {
        if (leaseRepo.existsByRentalUnitUnitId(id)) {
            throw new RuntimeException("Cannot hard-delete a rental unit that has lease history.");
        }
        unitRepo.deleteById(id);
    }
}
