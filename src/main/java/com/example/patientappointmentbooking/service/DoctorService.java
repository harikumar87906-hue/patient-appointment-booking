package com.example.patientappointmentbooking.service;

import com.example.patientappointmentbooking.dto.CreateSlotRequest;
import com.example.patientappointmentbooking.dto.DoctorResponse;
import com.example.patientappointmentbooking.dto.SlotResponse;
import com.example.patientappointmentbooking.entity.AvailabilitySlot;
import com.example.patientappointmentbooking.entity.Doctor;
import com.example.patientappointmentbooking.exception.ResourceNotFoundException;
import com.example.patientappointmentbooking.exception.UnauthorizedActionException;
import com.example.patientappointmentbooking.repository.AvailabilitySlotRepository;
import com.example.patientappointmentbooking.repository.DoctorRepository;
import com.example.patientappointmentbooking.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final AvailabilitySlotRepository slotRepository;

    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findAllWithUser().stream()
                .map(this::mapToDoctorResponse)
                .collect(Collectors.toList());
    }

    public DoctorResponse getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        return mapToDoctorResponse(doctor);
    }

    public List<SlotResponse> getAvailableSlots(Long doctorId) {
        Doctor doctor = doctorRepository.findByIdWithUser(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));

        return slotRepository.findAvailableSlotsByDoctorAndDateRange(doctorId, LocalDateTime.now())
                .stream()
                .map(slot -> mapToSlotResponse(slot, doctor))
                .collect(Collectors.toList());
    }

    public List<SlotResponse> getAllSlots(Long doctorId) {
        Doctor doctor = doctorRepository.findByIdWithUser(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));

        return slotRepository.findAllByDoctorId(doctorId)
                .stream()
                .map(slot -> mapToSlotResponse(slot, doctor))
                .collect(Collectors.toList());
    }

    @Transactional
    public SlotResponse createSlot(CreateSlotRequest request) {
        CustomUserDetails currentUser = (CustomUserDetails) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();

        Doctor doctor = doctorRepository.findByIdWithUser(currentUser.getId())
                .orElseThrow(() -> new UnauthorizedActionException("Only doctors can create slots"));

        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new IllegalArgumentException("Start time must be before end time");
        }

        if (request.getStartTime().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Cannot create a slot in the past");
        }

        AvailabilitySlot slot = AvailabilitySlot.builder()
                .doctor(doctor)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .isBooked(false)
                .build();

        slot = slotRepository.save(slot);
        return mapToSlotResponse(slot, doctor);
    }

    @Transactional
    public void deleteSlot(Long slotId) {
        CustomUserDetails currentUser = (CustomUserDetails) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();

        AvailabilitySlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found with id: " + slotId));

        if (!slot.getDoctor().getId().equals(currentUser.getId())) {
            throw new UnauthorizedActionException("You can only delete your own slots");
        }

        if (slot.isBooked()) {
            throw new IllegalArgumentException("Cannot delete a booked slot");
        }

        slotRepository.delete(slot);
    }

    private DoctorResponse mapToDoctorResponse(Doctor doctor) {
        return DoctorResponse.builder()
                .id(doctor.getId())
                .firstName(doctor.getUser().getFirstName())
                .lastName(doctor.getUser().getLastName())
                .email(doctor.getUser().getEmail())
                .phone(doctor.getUser().getPhone())
                .specialization(doctor.getSpecialization())
                .bio(doctor.getBio())
                .consultationFee(doctor.getConsultationFee())
                .build();
    }

    private SlotResponse mapToSlotResponse(AvailabilitySlot slot, Doctor doctor) {
        return SlotResponse.builder()
                .id(slot.getId())
                .doctorId(doctor.getId())
                .doctorName(doctor.getUser().getFirstName() + " " + doctor.getUser().getLastName())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .booked(slot.isBooked())
                .build();
    }
}

