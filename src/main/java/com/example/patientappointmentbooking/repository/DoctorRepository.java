package com.example.patientappointmentbooking.repository;

import com.example.patientappointmentbooking.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    @Query("SELECT d FROM Doctor d JOIN FETCH d.user")
    List<Doctor> findAllWithUser();

    @Query("SELECT d FROM Doctor d JOIN FETCH d.user WHERE d.id = :id")
    Optional<Doctor> findByIdWithUser(Long id);

    @Query("SELECT d FROM Doctor d JOIN FETCH d.user WHERE d.specialization = :specialization")
    List<Doctor> findBySpecialization(String specialization);
}
