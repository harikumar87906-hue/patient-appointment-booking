package com.example.patientappointmentbooking.repository;

import com.example.patientappointmentbooking.entity.AvailabilitySlot;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {

    @Query("SELECT s FROM AvailabilitySlot s WHERE s.doctor.id = :doctorId AND s.isBooked = false AND s.startTime >= :start ORDER BY s.startTime")
    List<AvailabilitySlot> findAvailableSlotsByDoctorAndDateRange(
            @Param("doctorId") Long doctorId,
            @Param("start") LocalDateTime start);

    @Query("SELECT s FROM AvailabilitySlot s WHERE s.doctor.id = :doctorId ORDER BY s.startTime")
    List<AvailabilitySlot> findAllByDoctorId(@Param("doctorId") Long doctorId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM AvailabilitySlot s WHERE s.id = :slotId AND s.isBooked = false")
    Optional<AvailabilitySlot> findAvailableSlotForBooking(@Param("slotId") Long slotId);
}
