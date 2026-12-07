package com.example.backend.service;
import com.example.backend.entity.Property;
import com.example.backend.repository.PropertyRepository;
import com.example.backend.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PropertyService {
    private final PropertyRepository propRepo;
    private final RentalUnitRepository unitRepo;

    public PropertyService(PropertyRepository propRepo, RentalUnitRepository unitRepo) {
        this.propRepo = propRepo;
        this.unitRepo = unitRepo;
    }
    public List<Property> getAll() { return propRepo.findAll(); }
    public Property getById(Long id) { return propRepo.findById(id).orElseThrow(() -> new RuntimeException("Property not found")); }
    public Property create(Property p) { return propRepo.save(p); }
    public Property update(Long id, Property p) {
        Property existing = getById(id);
        existing.setPropertyCode(p.getPropertyCode());
        existing.setPropertyName(p.getPropertyName());
        existing.setPropertyType(p.getPropertyType());
        existing.setAddress(p.getAddress());
        existing.setCity(p.getCity());
        existing.setManagerName(p.getManagerName());
        existing.setActive(p.getActive());
        return propRepo.save(existing);
    }
    public void delete(Long id) {
        if (!unitRepo.findByPropertyPropertyId(id).isEmpty()) {
            throw new RuntimeException("Cannot delete property with existing rental units. Deactivate it instead.");
        }
        propRepo.deleteById(id);
    }
}
