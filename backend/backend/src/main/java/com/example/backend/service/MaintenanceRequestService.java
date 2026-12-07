package com.example.backend.service;
import com.example.backend.entity.MaintenanceRequest;
import com.example.backend.entity.RentalUnit;
import com.example.backend.entity.Tenant;
import com.example.backend.repository.MaintenanceRequestRepository;
import com.example.backend.repository.RentalUnitRepository;
import com.example.backend.repository.TenantRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class MaintenanceRequestService {
    private final MaintenanceRequestRepository reqRepo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;

    public MaintenanceRequestService(MaintenanceRequestRepository reqRepo, RentalUnitRepository unitRepo, TenantRepository tenantRepo) {
        this.reqRepo = reqRepo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
    }
    public List<MaintenanceRequest> getAll() { return reqRepo.findAll(); }
    public MaintenanceRequest getById(Long id) { return reqRepo.findById(id).orElseThrow(() -> new RuntimeException("Request not found")); }

    public MaintenanceRequest create(MaintenanceRequest req) {
        RentalUnit unit = unitRepo.findById(req.getRentalUnit().getUnitId())
            .orElseThrow(() -> new RuntimeException("Rental Unit not found"));
        req.setRentalUnit(unit);
        if (req.getTenant() != null && req.getTenant().getTenantId() != null) {
            Tenant tenant = tenantRepo.findById(req.getTenant().getTenantId())
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
            req.setTenant(tenant);
        }
        if (req.getRequestDate() == null) req.setRequestDate(LocalDate.now());
        if (req.getStatus() == null) req.setStatus("Open");
        return reqRepo.save(req);
    }

    public MaintenanceRequest update(Long id, MaintenanceRequest r) {
        MaintenanceRequest existing = getById(id);
        existing.setIssueCategory(r.getIssueCategory());
        existing.setDescription(r.getDescription());
        existing.setPriority(r.getPriority());
        existing.setStatus(r.getStatus());
        existing.setResolutionNotes(r.getResolutionNotes());
        return reqRepo.save(existing);
    }

    public void delete(Long id) { reqRepo.deleteById(id); }
}
