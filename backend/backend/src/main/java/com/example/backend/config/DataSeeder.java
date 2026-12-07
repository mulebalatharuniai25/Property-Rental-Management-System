package com.example.backend.config;

import com.example.backend.entity.*;
import com.example.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;
import java.time.LocalDate;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDemoData(
            PropertyRepository propRepo,
            RentalUnitRepository unitRepo,
            TenantRepository tenantRepo,
            LeaseRepository leaseRepo,
            RentPaymentRepository payRepo,
            MaintenanceRequestRepository reqRepo) {
        return args -> {
            if (propRepo.count() > 0) {
                return;
            }

            Property p1 = new Property();
            p1.setPropertyCode("PROP-101");
            p1.setPropertyName("Prestige Lakeside Habitat");
            p1.setPropertyType("Apartment");
            p1.setCity("Bengaluru");
            p1.setAddress("Varthur Main Road, Whitefield");
            p1.setManagerName("Rohan Kulkarni");
            p1.setActive(true);
            p1 = propRepo.save(p1);

            Property p2 = new Property();
            p2.setPropertyCode("PROP-102");
            p2.setPropertyName("Embassy TechVillage Tower B");
            p2.setPropertyType("Commercial");
            p2.setCity("Bengaluru");
            p2.setAddress("Devarabeesanahalli, Outer Ring Road");
            p2.setManagerName("Sneha Murthy");
            p2.setActive(true);
            p2 = propRepo.save(p2);

            Property p3 = new Property();
            p3.setPropertyCode("PROP-103");
            p3.setPropertyName("Brigade Orchards Pavilion");
            p3.setPropertyType("Villa");
            p3.setCity("Bengaluru");
            p3.setAddress("NH 207, Devanahalli");
            p3.setManagerName("Karthik Gowda");
            p3.setActive(true);
            p3 = propRepo.save(p3);

            RentalUnit u1 = new RentalUnit();
            u1.setProperty(p1);
            u1.setUnitNumber("A-402");
            u1.setFloor(4);
            u1.setBedrooms(3);
            u1.setMonthlyRent(new BigDecimal("38000.00"));
            u1.setUnitStatus("Occupied");
            u1 = unitRepo.save(u1);

            RentalUnit u2 = new RentalUnit();
            u2.setProperty(p1);
            u2.setUnitNumber("B-1105");
            u2.setFloor(11);
            u2.setBedrooms(2);
            u2.setMonthlyRent(new BigDecimal("28500.00"));
            u2.setUnitStatus("Occupied");
            u2 = unitRepo.save(u2);

            RentalUnit u3 = new RentalUnit();
            u3.setProperty(p2);
            u3.setUnitNumber("Suite-701");
            u3.setFloor(7);
            u3.setBedrooms(0);
            u3.setMonthlyRent(new BigDecimal("95000.00"));
            u3.setUnitStatus("Occupied");
            u3 = unitRepo.save(u3);

            RentalUnit u4 = new RentalUnit();
            u4.setProperty(p3);
            u4.setUnitNumber("V-14");
            u4.setFloor(1);
            u4.setBedrooms(4);
            u4.setMonthlyRent(new BigDecimal("52000.00"));
            u4.setUnitStatus("Occupied");
            u4 = unitRepo.save(u4);

            RentalUnit u5 = new RentalUnit();
            u5.setProperty(p1);
            u5.setUnitNumber("C-204");
            u5.setFloor(2);
            u5.setBedrooms(2);
            u5.setMonthlyRent(new BigDecimal("27000.00"));
            u5.setUnitStatus("Vacant");
            unitRepo.save(u5);

            Tenant t1 = new Tenant();
            t1.setTenantCode("TEN-201");
            t1.setFullName("Ananya Rao");
            t1.setPhone("9845012345");
            t1.setEmail("ananya.rao@gmail.com");
            t1.setCurrentAddress("Indiranagar 2nd Stage, Bengaluru");
            t1 = tenantRepo.save(t1);

            Tenant t2 = new Tenant();
            t2.setTenantCode("TEN-202");
            t2.setFullName("Vikramaditya Nair");
            t2.setPhone("9900154321");
            t2.setEmail("vikram.nair@outlook.com");
            t2.setCurrentAddress("Jayanagar 4th Block, Bengaluru");
            t2 = tenantRepo.save(t2);

            Tenant t3 = new Tenant();
            t3.setTenantCode("TEN-203");
            t3.setFullName("Arjun Mehta (NovaCloud Labs)");
            t3.setPhone("9880277889");
            t3.setEmail("ops@novacloudlabs.in");
            t3.setCurrentAddress("HSR Layout Sector 2, Bengaluru");
            t3 = tenantRepo.save(t3);

            Tenant t4 = new Tenant();
            t4.setTenantCode("TEN-204");
            t4.setFullName("Meera Krishnan");
            t4.setPhone("9741199002");
            t4.setEmail("meera.krishnan@gmail.com");
            t4.setCurrentAddress("Koramangala 5th Block, Bengaluru");
            t4 = tenantRepo.save(t4);

            Lease l1 = new Lease();
            l1.setLeaseNumber("LSE-2026-01");
            l1.setRentalUnit(u1);
            l1.setTenant(t1);
            l1.setStartDate(LocalDate.now().minusMonths(5));
            l1.setEndDate(LocalDate.now().plusMonths(7));
            l1.setMonthlyRent(new BigDecimal("38000.00"));
            l1.setDepositAmount(new BigDecimal("150000.00"));
            l1.setLeaseStatus("Active");
            l1 = leaseRepo.save(l1);

            Lease l2 = new Lease();
            l2.setLeaseNumber("LSE-2026-02");
            l2.setRentalUnit(u2);
            l2.setTenant(t2);
            l2.setStartDate(LocalDate.now().minusMonths(11));
            l2.setEndDate(LocalDate.now().plusDays(14));
            l2.setMonthlyRent(new BigDecimal("28500.00"));
            l2.setDepositAmount(new BigDecimal("100000.00"));
            l2.setLeaseStatus("Active");
            l2 = leaseRepo.save(l2);

            Lease l3 = new Lease();
            l3.setLeaseNumber("LSE-2026-03");
            l3.setRentalUnit(u3);
            l3.setTenant(t3);
            l3.setStartDate(LocalDate.now().minusMonths(8));
            l3.setEndDate(LocalDate.now().plusMonths(16));
            l3.setMonthlyRent(new BigDecimal("95000.00"));
            l3.setDepositAmount(new BigDecimal("450000.00"));
            l3.setLeaseStatus("Active");
            l3 = leaseRepo.save(l3);

            Lease l4 = new Lease();
            l4.setLeaseNumber("LSE-2026-04");
            l4.setRentalUnit(u4);
            l4.setTenant(t4);
            l4.setStartDate(LocalDate.now().minusMonths(12));
            l4.setEndDate(LocalDate.now().minusDays(3));
            l4.setMonthlyRent(new BigDecimal("52000.00"));
            l4.setDepositAmount(new BigDecimal("200000.00"));
            l4.setLeaseStatus("Active");
            l4 = leaseRepo.save(l4);

            RentPayment rp1 = new RentPayment();
            rp1.setReceiptNumber("RCP-2026-101");
            rp1.setLease(l1);
            rp1.setBillingMonth("Dec 2026");
            rp1.setAmountPaid(38000.0);
            rp1.setPaymentDate(LocalDate.now().minusDays(3));
            rp1.setPaymentMode("UPI");
            rp1.setTransactionRef("UPI6349821045");
            rp1.setPaymentStatus("Paid");
            payRepo.save(rp1);

            RentPayment rp2 = new RentPayment();
            rp2.setReceiptNumber("RCP-2026-102");
            rp2.setLease(l3);
            rp2.setBillingMonth("Dec 2026");
            rp2.setAmountPaid(95000.0);
            rp2.setPaymentDate(LocalDate.now().minusDays(2));
            rp2.setPaymentMode("NEFT / Bank Transfer");
            rp2.setTransactionRef("HDFCN2634190822");
            rp2.setPaymentStatus("Paid");
            payRepo.save(rp2);

            RentPayment rp3 = new RentPayment();
            rp3.setReceiptNumber("RCP-2026-103");
            rp3.setLease(l2);
            rp3.setBillingMonth("Dec 2026");
            rp3.setAmountPaid(28500.0);
            rp3.setPaymentDate(LocalDate.now());
            rp3.setPaymentMode("UPI");
            rp3.setTransactionRef("PENDING-DEC26");
            rp3.setPaymentStatus("Pending");
            payRepo.save(rp3);

            MaintenanceRequest mr1 = new MaintenanceRequest();
            mr1.setRentalUnit(u3);
            mr1.setTenant(t3);
            mr1.setRequestDate(LocalDate.now().minusDays(2));
            mr1.setIssueCategory("HVAC / Electrical");
            mr1.setDescription("Server room split AC compressor tripping under peak load");
            mr1.setPriority("High");
            mr1.setStatus("Open");
            reqRepo.save(mr1);

            MaintenanceRequest mr2 = new MaintenanceRequest();
            mr2.setRentalUnit(u1);
            mr2.setTenant(t1);
            mr2.setRequestDate(LocalDate.now().minusDays(5));
            mr2.setIssueCategory("Plumbing");
            mr2.setDescription("Master bathroom concealed diverter valve dripping");
            mr2.setPriority("Medium");
            mr2.setStatus("In Progress");
            reqRepo.save(mr2);

            MaintenanceRequest mr3 = new MaintenanceRequest();
            mr3.setRentalUnit(u2);
            mr3.setTenant(t2);
            mr3.setRequestDate(LocalDate.now().minusDays(9));
            mr3.setIssueCategory("Carpentry");
            mr3.setDescription("Main door smart-lock alignment and hinge lubrication");
            mr3.setPriority("Low");
            mr3.setStatus("Resolved");
            mr3.setResolutionNotes("Adjusted strike plate and replaced battery pack.");
            reqRepo.save(mr3);
        };
    }
}