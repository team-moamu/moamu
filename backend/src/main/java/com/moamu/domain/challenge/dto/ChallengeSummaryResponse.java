package com.moamu.domain.challenge.dto;

public record ChallengeSummaryResponse(
    long inProgressCount,
    long completedCount,
    long exhibitionCount
) {
}