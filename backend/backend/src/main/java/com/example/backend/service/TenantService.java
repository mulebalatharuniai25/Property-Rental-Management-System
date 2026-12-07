package com.example.backend.service;
import com.example.backend.entity.Tenant;
import com.example.backend.repository.LeaseRepository;
import com.example.backend.repository.TenantRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TenantService {
    private final TenantRepository tenantRepo;
    private final LeaseRepository leaseRepo;

    public TenantService(TenantRepository tenantRepo, LeaseRepository leaseRepo) {
        this.tenantRepo = tenantRepo;
        this.leaseRepo = leaseRepo;
    }
    public List<Tenant> getAll() { return tenantRepo.findAll(); }
    public Tenant getById(Long id) { return tenantRepo.findById(id).orElseThrow(() -> new RuntimeException("Tenant not found")); }
    public Tenant create(Tenant t) { return tenantRepo.save(t); }
    public Tenant update(Long id, Tenant t) {
        Tenant existing = getById(id);
        existing.setTenantCode(t.getTenantCode());
        existing.setFullName(t.getFullName());
        existing.setPhone(t.getPhone());
        existing.setEmail(t.getEmail());
        existing.setCurrentAddress(t.getCurrentAddress());
        return tenantRepo.save(existing);
    }
    public void delete(Long id) {
        if (leaseRepo.existsByTenantTenantId(id)) {
            throw new RuntimeException("Cannot hard-delete a tenant that has lease history.");
        }
        tenantRepo.deleteById(id);
    }
}
