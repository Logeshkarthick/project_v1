package com.tms.jbpm.controller;

import com.tms.jbpm.constants.ApiConstants;
import com.tms.jbpm.dto.ApprovalActionRequestDTO;
import com.tms.jbpm.dto.EmployeeLogDateRequest;
import com.tms.jbpm.service.ApprovalService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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

    @PostMapping(ApiConstants.GET_BULK_LOGDATES_FORAPPROVAL)
    public ResponseEntity<?> getLatestPidsByEmployeesAndLogDates(
            @RequestBody List<EmployeeLogDateRequest> requests) {
        return ResponseEntity.ok(
                approvalService.getLatestPendingPidsByEmployeeIdsAndLogDates(requests));
    }

}