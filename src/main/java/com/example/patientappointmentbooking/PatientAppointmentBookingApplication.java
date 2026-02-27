package com.example.patientappointmentbooking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class PatientAppointmentBookingApplication {

	public static void main(String[] args) {
		SpringApplication.run(PatientAppointmentBookingApplication.class, args);
	}

}
