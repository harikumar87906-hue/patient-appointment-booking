package com.example.patientappointmentbooking.controller;

import com.example.patientappointmentbooking.dto.AuditLogResponse;
import com.example.patientappointmentbooking.dto.CreateDoctorRequest;
import com.example.patientappointmentbooking.dto.DoctorResponse;
import com.example.patientappointmentbooking.dto.UserResponse;
import com.example.patientappointmentbooking.entity.Role;
import com.example.patientappointmentbooking.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/users/doctors")
    public ResponseEntity<List<UserResponse>> getDoctors() {
        return ResponseEntity.ok(adminService.getUsersByRole(Role.DOCTOR));
    }

    @GetMapping("/users/patients")
    public ResponseEntity<List<UserResponse>> getPatients() {
        return ResponseEntity.ok(adminService.getUsersByRole(Role.PATIENT));
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorResponse> createDoctor(@Valid @RequestBody CreateDoctorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createDoctor(request));
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<Void> toggleUserEnabled(@PathVariable Long id) {
        adminService.toggleUserEnabled(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/doctors/{id}")
    public ResponseEntity<Void> deleteDoctor(@PathVariable Long id) {
        adminService.deleteDoctor(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }
}
