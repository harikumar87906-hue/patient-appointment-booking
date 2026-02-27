package com.example.patientappointmentbooking.service;

import com.example.patientappointmentbooking.dto.AppointmentResponse;
import com.example.patientappointmentbooking.dto.CreateAppointmentRequest;
import com.example.patientappointmentbooking.dto.RescheduleRequest;
import com.example.patientappointmentbooking.entity.*;
import com.example.patientappointmentbooking.exception.ResourceNotFoundException;
import com.example.patientappointmentbooking.exception.SlotAlreadyBookedException;
import com.example.patientappointmentbooking.exception.UnauthorizedActionException;
import com.example.patientappointmentbooking.repository.AppointmentRepository;
import com.example.patientappointmentbooking.repository.AvailabilitySlotRepository;
import com.example.patientappointmentbooking.repository.DoctorRepository;
import com.example.patientappointmentbooking.repository.PatientRepository;
import com.example.patientappointmentbooking.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final EmailService emailService;

    @Transactional
    public AppointmentResponse createAppointment(CreateAppointmentRequest request) {
        CustomUserDetails currentUser = getCurrentUser();

        // Verify patient exists
        Patient patient = patientRepository.findByIdWithUser(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        // Verify doctor exists
        Doctor doctor = doctorRepository.findByIdWithUser(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        // Use pessimistic locking to prevent double-booking
        AvailabilitySlot slot = slotRepository.findAvailableSlotForBooking(request.getSlotId())
                .orElseThrow(() -> new SlotAlreadyBookedException(
                        "This slot is no longer available. It may have been booked by another patient."));

        // Verify slot belongs to the requested doctor
        if (!slot.getDoctor().getId().equals(request.getDoctorId())) {
            throw new IllegalArgumentException("Slot does not belong to the specified doctor");
        }

        // Mark slot as booked
        slot.setBooked(true);
        slotRepository.save(slot);

        // Create appointment
        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .slot(slot)
                .appointmentDate(slot.getStartTime().toLocalDate())
                .startTime(slot.getStartTime().toLocalTime())
                .endTime(slot.getEndTime().toLocalTime())
                .status(AppointmentStatus.SCHEDULED)
                .reason(request.getReason())
                .build();

        appointment = appointmentRepository.save(appointment);

        // Send email notification (async)
        try {
            emailService.sendAppointmentConfirmation(
                    patient.getUser().getEmail(),
                    patient.getUser().getFirstName(),
                    doctor.getUser().getFirstName() + " " + doctor.getUser().getLastName(),
                    appointment.getAppointmentDate().toString(),
                    appointment.getStartTime().toString());
        } catch (Exception e) {
            log.warn("Failed to send appointment confirmation email", e);
        }

        return mapToResponse(appointment);
    }

    public List<AppointmentResponse> getMyAppointments() {
        CustomUserDetails currentUser = getCurrentUser();
        String role = currentUser.getRole();

        List<Appointment> appointments;
        if ("DOCTOR".equals(role)) {
            appointments = appointmentRepository.findByDoctorId(currentUser.getId());
        } else {
            appointments = appointmentRepository.findByPatientId(currentUser.getId());
        }

        return appointments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse rescheduleAppointment(Long appointmentId, RescheduleRequest request) {
        CustomUserDetails currentUser = getCurrentUser();

        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        // Verify ownership
        if (!appointment.getPatient().getId().equals(currentUser.getId())) {
            throw new UnauthorizedActionException("You can only reschedule your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED ||
                appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException("Cannot reschedule a " + appointment.getStatus() + " appointment");
        }

        // Free the old slot
        if (appointment.getSlot() != null) {
            AvailabilitySlot oldSlot = appointment.getSlot();
            oldSlot.setBooked(false);
            slotRepository.save(oldSlot);
        }

        // Lock and book new slot
        AvailabilitySlot newSlot = slotRepository.findAvailableSlotForBooking(request.getNewSlotId())
                .orElseThrow(() -> new SlotAlreadyBookedException("The new slot is no longer available"));

        newSlot.setBooked(true);
        slotRepository.save(newSlot);

        // Update appointment
        appointment.setSlot(newSlot);
        appointment.setAppointmentDate(newSlot.getStartTime().toLocalDate());
        appointment.setStartTime(newSlot.getStartTime().toLocalTime());
        appointment.setEndTime(newSlot.getEndTime().toLocalTime());
        appointment.setStatus(AppointmentStatus.SCHEDULED);

        appointment = appointmentRepository.save(appointment);

        return mapToResponse(appointment);
    }

    @Transactional
    public AppointmentResponse cancelAppointment(Long appointmentId) {
        CustomUserDetails currentUser = getCurrentUser();

        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        // Verify ownership (patient or doctor can cancel)
        boolean isPatient = appointment.getPatient().getId().equals(currentUser.getId());
        boolean isDoctor = appointment.getDoctor().getId().equals(currentUser.getId());

        if (!isPatient && !isDoctor) {
            throw new UnauthorizedActionException("You can only cancel your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new IllegalArgumentException("Appointment is already cancelled");
        }

        // Free the slot
        if (appointment.getSlot() != null) {
            AvailabilitySlot slot = appointment.getSlot();
            slot.setBooked(false);
            slotRepository.save(slot);
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment = appointmentRepository.save(appointment);

        // Send cancellation email
        try {
            emailService.sendAppointmentCancellation(
                    appointment.getPatient().getUser().getEmail(),
                    appointment.getPatient().getUser().getFirstName(),
                    appointment.getDoctor().getUser().getFirstName() + " " +
                            appointment.getDoctor().getUser().getLastName(),
                    appointment.getAppointmentDate().toString());
        } catch (Exception e) {
            log.warn("Failed to send cancellation email", e);
        }

        return mapToResponse(appointment);
    }

    private AppointmentResponse mapToResponse(Appointment appointment) {
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .doctorId(appointment.getDoctor().getId())
                .doctorName(appointment.getDoctor().getUser().getFirstName() + " " +
                        appointment.getDoctor().getUser().getLastName())
                .doctorSpecialization(appointment.getDoctor().getSpecialization())
                .patientId(appointment.getPatient().getId())
                .patientName(appointment.getPatient().getUser().getFirstName() + " " +
                        appointment.getPatient().getUser().getLastName())
                .appointmentDate(appointment.getAppointmentDate())
                .startTime(appointment.getStartTime())
                .endTime(appointment.getEndTime())
                .status(appointment.getStatus().name())
                .reason(appointment.getReason())
                .createdAt(appointment.getCreatedAt())
                .build();
    }

    private CustomUserDetails getCurrentUser() {
        return (CustomUserDetails) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
    }
}

