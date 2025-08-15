package com.emailassistant.EmailAssistant.model;

public class EmailRequest {

    private String emailBody;
    private Tone tone;

    public EmailRequest() {
    }

    public EmailRequest(String emailBody, Tone tone) {
        this.emailBody = emailBody;
        this.tone = tone;
    }

    public String getEmailBody() {
        return emailBody;
    }

    public void setEmailBody(String emailBody) {
        this.emailBody = emailBody;
    }

    public Tone getTone() {
        return tone;
    }

    public void setTone(Tone tone) {
        this.tone = tone;
    }
}
