package com.emailassistant.EmailAssistant.controller;

import com.emailassistant.EmailAssistant.service.GeminiReplyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reply")
public class ReplyController {

    private final GeminiReplyService geminiReplyService;

    public ReplyController(GeminiReplyService geminiReplyService) {
        this.geminiReplyService = geminiReplyService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> generateReply(@RequestBody Map<String, String> request) {
        String emailBody = request.get("emailBody");
        String tone = request.get("tone");

        if (emailBody == null || emailBody.isBlank() || tone == null || tone.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "emailBody and tone are required"));
        }

        String reply = geminiReplyService.generateReply(emailBody, tone);
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}
