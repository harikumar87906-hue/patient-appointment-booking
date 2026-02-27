package com.example.patientappointmentbooking.service;

import com.example.patientappointmentbooking.entity.AuditLog;
import com.example.patientappointmentbooking.repository.AuditLogRepository;
import com.example.patientappointmentbooking.security.CustomUserDetails;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.HashMap;
import java.util.Map;

@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class AuditAspect {

    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    @Around("execution(* com.appointment.service.AppointmentService.createAppointment(..)) || " +
            "execution(* com.appointment.service.AppointmentService.rescheduleAppointment(..)) || " +
            "execution(* com.appointment.service.AppointmentService.cancelAppointment(..))")
    public Object auditAppointmentActions(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().getName();
        String action = mapMethodToAction(methodName);

        Object result = joinPoint.proceed();

        try {
            Long userId = getCurrentUserId();
            String ipAddress = getClientIp();

            Map<String, Object> details = new HashMap<>();
            details.put("method", methodName);
            details.put("args", joinPoint.getArgs().length > 0 ? joinPoint.getArgs()[0].toString() : "none");

            AuditLog auditLog = AuditLog.builder()
                    .userId(userId)
                    .action(action)
                    .details(objectMapper.writeValueAsString(details))
                    .ipAddress(ipAddress)
                    .build();

            auditLogRepository.save(auditLog);
            log.debug("Audit log created: {} by user {}", action, userId);
        } catch (Exception e) {
            log.error("Failed to create audit log", e);
        }

        return result;
    }

    private String mapMethodToAction(String methodName) {
        return switch (methodName) {
            case "createAppointment" -> "CREATE_APPOINTMENT";
            case "rescheduleAppointment" -> "RESCHEDULE_APPOINTMENT";
            case "cancelAppointment" -> "CANCEL_APPOINTMENT";
            default -> "UNKNOWN_ACTION";
        };
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getId();
        }
        return null;
    }

    private String getClientIp() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest request = attrs.getRequest();
                String xForwardedFor = request.getHeader("X-Forwarded-For");
                if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                    return xForwardedFor.split(",")[0].trim();
                }
                return request.getRemoteAddr();
            }
        } catch (Exception e) {
            log.debug("Could not determine client IP", e);
        }
        return "unknown";
    }
}

