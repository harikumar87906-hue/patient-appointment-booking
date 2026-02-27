package com.example.patientappointmentbooking.controller;

import com.example.patientappointmentbooking.dto.CreateSlotRequest;
import com.example.patientappointmentbooking.dto.DoctorResponse;
import com.example.patientappointmentbooking.dto.SlotResponse;
import com.example.patientappointmentbooking.security.CustomUserDetails;
import com.example.patientappointmentbooking.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @GetMapping
    public ResponseEntity<List<DoctorResponse>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorResponse> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @GetMapping("/{id}/slots")
    public ResponseEntity<List<SlotResponse>> getAvailableSlots(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getAvailableSlots(id));
    }

    @GetMapping("/my/slots")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<List<SlotResponse>> getMySlots(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(doctorService.getAllSlots(userDetails.getId()));
    }

    @PostMapping("/slots")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<SlotResponse> createSlot(@Valid @RequestBody CreateSlotRequest request) {
        SlotResponse response = doctorService.createSlot(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/slots/{slotId}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<Void> deleteSlot(@PathVariable Long slotId) {
        doctorService.deleteSlot(slotId);
        return ResponseEntity.noContent().build();
    }
}

