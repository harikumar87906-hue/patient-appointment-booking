package com.example.patientappointmentbooking.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendAppointmentConfirmation(String to, String patientName, String doctorName,
                                            String date, String time) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("Appointment Confirmation - MedBook");
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "Your appointment has been successfully booked!\n\n" +
                            "Details:\n" +
                            "  Doctor: Dr. %s\n" +
                            "  Date: %s\n" +
                            "  Time: %s\n\n" +
                            "Please arrive 10 minutes before your scheduled time.\n\n" +
                            "Best regards,\n" +
                            "MedBook Team",
                    patientName, doctorName, date, time));
            mailSender.send(message);
            log.info("Appointment confirmation email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send appointment confirmation email to {}", to, e);
        }
    }

    @Async
    public void sendAppointmentCancellation(String to, String patientName, String doctorName, String date) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("Appointment Cancelled - MedBook");
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "Your appointment with Dr. %s on %s has been cancelled.\n\n" +
                            "If you need to book a new appointment, please visit our website.\n\n" +
                            "Best regards,\n" +
                            "MedBook Team",
                    patientName, doctorName, date));
            mailSender.send(message);
            log.info("Appointment cancellation email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send cancellation email to {}", to, e);
        }
    }
}

