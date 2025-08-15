package com.emailassistant.EmailAssistant.controller;

import com.emailassistant.EmailAssistant.model.EmailRequest;
import com.emailassistant.EmailAssistant.service.GeminiReplyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
public class EmailController {

    @Autowired
    private GeminiReplyService geminiService;

    @PostMapping("/reply")
    public ResponseEntity<String> generateReply(@RequestBody EmailRequest request) {
        if (request.getEmailBody() == null || request.getEmailBody().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Email body is required");
        }
        if (request.getTone() == null) {
            return ResponseEntity.badRequest().body("Error: Tone is required");
        }
        String reply = geminiService.generateReply(request.getEmailBody(), request.getTone().toString());
        return ResponseEntity.ok(reply);
    }

}
