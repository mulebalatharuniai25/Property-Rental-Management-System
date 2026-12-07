package com.example.backend.repository;
import com.example.backend.entity.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {}
