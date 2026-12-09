package com.moamu.domain.user.exception;

import org.springframework.http.HttpStatus;

import com.moamu.global.exception.ErrorCode;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum UserErrorCode implements ErrorCode {

   // 이미 등록된 이메일로 회원가입 요청 한 경우
   DUPLICATE_LOGIN_ID(
         HttpStatus.CONFLICT,
         "DUPLICATE_LOGIN_ID",
         "이미 사용 중인 이메일입니다."),

   // 이메일이 없거나 비밀번호가 일치하지 않는 경우
   INVALID_CREDENTIALS(
         HttpStatus.UNAUTHORIZED,
         "INVALID_CREDENTIALS",
         "이메일 또는 비밀번호가 올바르지 않습니다."),

   // 탈퇴 등으로 로그인할 수 없는 경우
   LOGIN_NOT_ALLOWED(
         HttpStatus.FORBIDDEN,
         "LOGIN_NOT_ALLOWED",
         "로그인할 수 없는 회원입니다."),

   INVALID_CURRENT_PASSWORD(
         HttpStatus.BAD_REQUEST,
         "INVALID_CURRENT_PASSWORD",
         "현재 비밀번호가 올바르지 않아요."),

   SAME_AS_CURRENT_PASSWORD(
         HttpStatus.BAD_REQUEST,
         "SAME_AS_CURRENT_PASSWORD",
         "새 비밀번호는 현재 비밀번호와 다르게 입력해 주세요."),

   USER_NOT_FOUND(
         HttpStatus.NOT_FOUND,
         "USER_NOT_FOUND",
         "회원 정보를 찾을 수 없습니다."),

   VERIFICATION_RESEND_TOO_SOON(
         HttpStatus.TOO_MANY_REQUESTS,
         "VERIFICATION_RESEND_TOO_SOON",
         "잠시 후 인증번호를 다시 요청해 주세요."),

   VERIFICATION_MAIL_FAILED(
         HttpStatus.SERVICE_UNAVAILABLE,
         "VERIFICATION_MAIL_FAILED",
         "인증번호를 보내지 못했어요. 잠시 후 다시 시도해 주세요."),

   INVALID_VERIFICATION_CODE(
         HttpStatus.BAD_REQUEST,
         "INVALID_VERIFICATION_CODE",
         "인증번호가 올바르지 않거나 만료됐어요."),

   VERIFICATION_ATTEMPTS_EXCEEDED(
         HttpStatus.TOO_MANY_REQUESTS,
         "VERIFICATION_ATTEMPTS_EXCEEDED",
         "입력 횟수를 초과했어요. 인증번호를 다시 요청해 주세요."),

   INVALID_EMAIL_VERIFICATION_TOKEN(
         HttpStatus.BAD_REQUEST,
         "INVALID_EMAIL_VERIFICATION_TOKEN",
         "이메일 인증이 만료되었거나 가입 이메일과 일치하지 않아요. 다시 인증해 주세요."),

   INVALID_PASSWORD_RESET_TOKEN(
         HttpStatus.BAD_REQUEST,
         "INVALID_PASSWORD_RESET_TOKEN",
         "비밀번호 재설정 인증이 만료됐어요. 다시 인증해 주세요.");

   private final HttpStatus httpStatus;
   private final String code;
   private final String message;

}