package com.emailassistant.EmailAssistant.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiReplyService {

    private static final Logger logger = LoggerFactory.getLogger(GeminiReplyService.class);

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    @Value("${gemini.prompt.template}")
    private String promptTemplate;


    public String generateReply(String emailBody, String tone) {
        RestTemplate restTemplate = new RestTemplate();

        String prompt = promptTemplate
                .replace("{tone}", tone)
                .replace("{emailBody}", emailBody);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );


        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            logger.info("Sending request to Gemini API...");

            ResponseEntity<Map> response = restTemplate.exchange(
                    apiUrl + apiKey, HttpMethod.POST, entity, Map.class
            );

            if (response.getStatusCode() != HttpStatus.OK) {
                logger.error("Gemini API returned status: {}", response.getStatusCode());
                return "Error: Gemini API returned status " + response.getStatusCode();
            }

            // Parse Gemini API response
            Map<String, Object> body = response.getBody();
            if (body == null || !body.containsKey("candidates")) {
                logger.error("Gemini API response missing 'candidates' field");
                return "Error: No reply generated (missing candidates)";
            }

            List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
            if (candidates.isEmpty()) {
                logger.warn("Gemini API returned empty candidates list");
                return "Error: No reply generated (empty candidates)";
            }

            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            if (content == null || !content.containsKey("parts")) {
                logger.error("Candidate content missing 'parts' field");
                return "Error: Invalid reply format";
            }

            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            if (parts.isEmpty() || parts.get(0).get("text") == null) {
                logger.error("Parts list is empty or missing text");
                return "Error: No reply text available";
            }

            String reply = parts.get(0).get("text").toString();
            logger.info("Gemini API reply generated successfully");
            return reply;

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            logger.error("Gemini API HTTP error: {}", e.getMessage(), e);
            return "Error: Gemini API returned " + e.getStatusCode();
        } catch (Exception e) {
            logger.error("Unexpected error while calling Gemini API: {}", e.getMessage(), e);
            return "Error: " + e.getMessage();
        }
    }
}
