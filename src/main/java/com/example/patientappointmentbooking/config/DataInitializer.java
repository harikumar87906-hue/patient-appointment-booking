package com.example.patientappointmentbooking.config;

import com.example.patientappointmentbooking.entity.*;
import com.example.patientappointmentbooking.repository.AvailabilitySlotRepository;
import com.example.patientappointmentbooking.repository.DoctorRepository;
import com.example.patientappointmentbooking.repository.PatientRepository;
import com.example.patientappointmentbooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

        private final UserRepository userRepository;
        private final DoctorRepository doctorRepository;
        private final PatientRepository patientRepository;
        private final AvailabilitySlotRepository slotRepository;
        private final PasswordEncoder passwordEncoder;

        @Override
        public void run(String... args) {
                if (userRepository.count() > 0) {
                        log.info("Database already initialized, skipping data seeding.");
                        return;
                }

                log.info("Initializing sample data...");

                // Create Admin
                User adminUser = User.builder()
                                .email("admin@hospital.com")
                                .passwordHash(passwordEncoder.encode("Admin@123"))
                                .firstName("System")
                                .lastName("Admin")
                                .phone("1234567890")
                                .role(Role.ADMIN)
                                .enabled(true)
                                .build();
                userRepository.save(adminUser);

                // Create Doctor 1 - Cardiologist
                User doctorUser1 = User.builder()
                                .email("dr.smith@hospital.com")
                                .passwordHash(passwordEncoder.encode("Doctor@123"))
                                .firstName("John")
                                .lastName("Smith")
                                .phone("9876543210")
                                .role(Role.DOCTOR)
                                .enabled(true)
                                .build();
                doctorUser1 = userRepository.save(doctorUser1);

                Doctor doctor1 = Doctor.builder()
                                .user(doctorUser1)
                                .specialization("Cardiology")
                                .bio("Board-certified cardiologist with 15 years of experience in interventional cardiology. Specializes in heart disease prevention and treatment.")
                                .consultationFee(new BigDecimal("150.00"))
                                .build();
                doctor1 = doctorRepository.save(doctor1);

                // Create Doctor 2 - Dermatologist
                User doctorUser2 = User.builder()
                                .email("dr.jones@hospital.com")
                                .passwordHash(passwordEncoder.encode("Doctor@123"))
                                .firstName("Sarah")
                                .lastName("Jones")
                                .phone("5551234567")
                                .role(Role.DOCTOR)
                                .enabled(true)
                                .build();
                doctorUser2 = userRepository.save(doctorUser2);

                Doctor doctor2 = Doctor.builder()
                                .user(doctorUser2)
                                .specialization("Dermatology")
                                .bio("Expert dermatologist specializing in skin care, cosmetic procedures, and treatment of skin conditions. 10 years of clinical experience.")
                                .consultationFee(new BigDecimal("120.00"))
                                .build();
                doctorRepository.save(doctor2);

                // Create Patient 1
                User patientUser1 = User.builder()
                                .email("john.doe@email.com")
                                .passwordHash(passwordEncoder.encode("Patient@123"))
                                .firstName("John")
                                .lastName("Doe")
                                .phone("5559876543")
                                .role(Role.PATIENT)
                                .enabled(true)
                                .build();
                patientUser1 = userRepository.save(patientUser1);

                Patient patient1 = Patient.builder()
                                .user(patientUser1)
                                .build();
                patientRepository.save(patient1);

                // Create Patient 2
                User patientUser2 = User.builder()
                                .email("jane.wilson@email.com")
                                .passwordHash(passwordEncoder.encode("Patient@123"))
                                .firstName("Jane")
                                .lastName("Wilson")
                                .phone("5551112222")
                                .role(Role.PATIENT)
                                .enabled(true)
                                .build();
                patientUser2 = userRepository.save(patientUser2);

                Patient patient2 = Patient.builder()
                                .user(patientUser2)
                                .build();
                patientRepository.save(patient2);

                // Create availability slots for Dr. Smith (future dates)
                LocalDateTime baseDate = LocalDateTime.now().plusDays(1).withHour(9).withMinute(0).withSecond(0)
                                .withNano(0);
                for (int day = 0; day < 5; day++) {
                        for (int slot = 0; slot < 6; slot++) {
                                LocalDateTime startTime = baseDate.plusDays(day).plusMinutes(slot * 30L);
                                LocalDateTime endTime = startTime.plusMinutes(30);
                                AvailabilitySlot availabilitySlot = AvailabilitySlot.builder()
                                                .doctor(doctor1)
                                                .startTime(startTime)
                                                .endTime(endTime)
                                                .isBooked(false)
                                                .build();
                                slotRepository.save(availabilitySlot);
                        }
                }

                // Create availability slots for Dr. Jones
                for (int day = 0; day < 5; day++) {
                        for (int slot = 0; slot < 4; slot++) {
                                LocalDateTime startTime = baseDate.plusDays(day).plusHours(1).plusMinutes(slot * 45L);
                                LocalDateTime endTime = startTime.plusMinutes(45);
                                AvailabilitySlot availabilitySlot = AvailabilitySlot.builder()
                                                .doctor(doctor2)
                                                .startTime(startTime)
                                                .endTime(endTime)
                                                .isBooked(false)
                                                .build();
                                slotRepository.save(availabilitySlot);
                        }
                }

                log.info("Sample data initialization complete!");
                log.info("===========================================");
                log.info("Sample Credentials:");
                log.info("  Admin:   admin@hospital.com / Admin@123");
                log.info("  Doctor:  dr.smith@hospital.com / Doctor@123");
                log.info("  Doctor:  dr.jones@hospital.com / Doctor@123");
                log.info("  Patient: john.doe@email.com / Patient@123");
                log.info("  Patient: jane.wilson@email.com / Patient@123");
                log.info("===========================================");
        }
}
