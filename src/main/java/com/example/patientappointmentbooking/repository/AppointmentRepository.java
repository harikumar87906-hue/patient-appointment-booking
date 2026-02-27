package com.example.patientappointmentbooking.repository;

import com.example.patientappointmentbooking.entity.Appointment;
import com.example.patientappointmentbooking.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("SELECT a FROM Appointment a JOIN FETCH a.doctor d JOIN FETCH d.user JOIN FETCH a.patient p JOIN FETCH p.user WHERE a.patient.id = :patientId ORDER BY a.appointmentDate DESC, a.startTime DESC")
    List<Appointment> findByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.doctor d JOIN FETCH d.user JOIN FETCH a.patient p JOIN FETCH p.user WHERE a.doctor.id = :doctorId ORDER BY a.appointmentDate DESC, a.startTime DESC")
    List<Appointment> findByDoctorId(@Param("doctorId") Long doctorId);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.doctor d JOIN FETCH d.user JOIN FETCH a.patient p JOIN FETCH p.user WHERE a.id = :id")
    Optional<Appointment> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.status IN :statuses")
    long countByDoctorIdAndStatusIn(@Param("doctorId") Long doctorId,
                                    @Param("statuses") List<AppointmentStatus> statuses);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.patient.id = :patientId AND a.status IN :statuses")
    long countByPatientIdAndStatusIn(@Param("patientId") Long patientId,
                                     @Param("statuses") List<AppointmentStatus> statuses);
}