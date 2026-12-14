package com.tms.jbpm.controller;

import com.tms.jbpm.constants.ApiConstants;
import com.tms.jbpm.dto.ApprovalActionRequestDTO;
import com.tms.jbpm.dto.EmployeeLogDateRequest;
import com.tms.jbpm.service.ApprovalService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@Slf4j
public class ApprovalController {

    private final ApprovalService approvalService;

    // START PROCESS

    @PostMapping(ApiConstants.START_APPROVAL_PROCESS)
    public ResponseEntity<?> startApprovalProcess(@RequestBody Map<String, Object> req) {

        Long pid = approvalService.startProcess(req);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Process started successfully",
                        "processInstanceId", pid));
    }

    // GET STATUS BY PID

    @GetMapping(ApiConstants.GET_STATUS_BY_PID)
    public ResponseEntity<?> getStatus(@PathVariable("pid") Long pid) {
        return ResponseEntity.ok(approvalService.getApprovalStatus(pid));
    }

    // COMPLETE TASK (APPROVE / REJECT)

    @PostMapping(ApiConstants.COMPLETE_TASK)
    public ResponseEntity<?> completeTask(@RequestBody ApprovalActionRequestDTO req) {

        List<String> results = approvalService.completeTasks(req);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Tasks processed",
                        "details", results));
    }

    // SLA EXPIRY (INTERNAL - FROM SCHEDULER)

    @PutMapping(ApiConstants.ESCALATE_SLA)
    public ResponseEntity<Void> signalSlaExpiry(
            @PathVariable("pid") Long pid,
            @RequestParam("level") String level) {
        approvalService.signalSlaExpiry(pid, level);
        return ResponseEntity.ok().build();
    }

    // ABORT PROCESS (PAYROLL SLA)

    @DeleteMapping(ApiConstants.ABORT_PROCESS)
    public ResponseEntity<Void> abortProcess(@PathVariable("pid") Long pid) {
        approvalService.abortProcess(pid);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(ApiConstants.UPDATE_PROCESS_STATUS)
    public ResponseEntity<?> updateStatus(
            @PathVariable("pid") Long pid,
            @RequestParam("status") String status) {
        log.info(" [CONTROLLER] update-status HIT → PID {} STATUS {}", pid, status);
        approvalService.updateStatusFromScheduler(pid, status);
        return ResponseEntity.ok("Status updated successfully");
    }

    @GetMapping(ApiConstants.GET_BY_PID)
    public ResponseEntity<ApprovalActionRequestDTO> getByPid(@PathVariable("pid") Long pid) {
        return ResponseEntity.ok(approvalService.getByPid(pid));
    }

    @GetMapping(ApiConstants.GET_PID_BY_EMPLOYEE_ID)
    public ResponseEntity<?> getPidByEmployeeId(
            @PathVariable("employeeId") String employeeId) {

        return ResponseEntity.ok(
                approvalService.getPidByEmployeeId(employeeId));
    }

    @GetMapping(ApiConstants.GET_LATEST_PID_BY_EMPLOYEE)
    public ResponseEntity<?> getLatestPidByEmployee(
            @PathVariable("employeeId") String employeeId) {
        Long pid = approvalService.getLatestPendingPidByEmployeeId(employeeId);

        Map<String, Object> response = new HashMap<>();

        response.put("employeeId", employeeId);
        response.put("pid", pid);
        response.put(
                "hasPendingApproval",
                pid != null);

        return ResponseEntity.ok(response);
    }

    @GetMapping(ApiConstants.GET_PIDS_BY_EMPLOYEE)
    public ResponseEntity<?> getLatestPidsByEmployees(

            @RequestParam("employeeIds") List<String> employeeIds) {
        return ResponseEntity.ok(
                approvalService.getLatestPendingPidsByEmployeeIds(employeeIds));
    }

    // Add this method to your existing ApprovalController.java

    // @PostMapping("/l2/action")
    // public ResponseEntity<?> processL2Action(@RequestBody
    // ApprovalActionRequestDTO req) {
    // log.info("L2 Action request - PID: {}, Approved: {}, Reason: {}",
    // req.getPids(), req.isApproved(), req.getReason());

    // // Validate reject reason
    // if (!req.isApproved() && (req.getReason() == null ||
    // req.getReason().trim().isEmpty())) {
    // return ResponseEntity.badRequest().body(Map.of(
    // "error", "Reason is mandatory for REJECT action",
    // "code", "MISSING_REASON"
    // ));
    // }

    // try {
    // String result = approvalService.completeTasks(req);

    // String finalStatus = req.isApproved() ? "APPROVED" : "REJECTED";

    // return ResponseEntity.ok(Map.of(
    // "message", result,
    // "pid", req.getPids(),
    // "status", finalStatus,
    // "timestamp", Instant.now().toString()
    // ));

    // } catch (IllegalArgumentException e) {
    // return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    // } catch (RuntimeException e) {
    // log.error("L2 processing error: ", e);
    // return ResponseEntity.internalServerError().body(Map.of("error",
    // e.getMessage()));
    // }
    // }

    @PostMapping("/latest-pids/by-employees-logdates")
    public ResponseEntity<?> getLatestPidsByEmployeesAndLogDates(
            @RequestBody List<EmployeeLogDateRequest> requests) {
        return ResponseEntity.ok(
                approvalService.getLatestPendingPidsByEmployeeIdsAndLogDates(requests));
    }

}