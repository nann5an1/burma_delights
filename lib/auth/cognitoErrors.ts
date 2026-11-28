import "server-only";
import { errorResponse, logError, type ErrorCode } from "@/lib/http";

// Maps a Cognito exception name to a stable error code.
export function cognitoErrorCode(e: unknown): ErrorCode {
  switch ((e as { name?: string } | null)?.name) {
    case "UsernameExistsException":
      return "email_taken";
    case "InvalidPasswordException":
      return "weak_password";
    case "InvalidParameterException":
      return "invalid_input";
    case "CodeMismatchException":
      return "wrong_code";
    case "ExpiredCodeException":
      return "expired_code";
    case "UserNotConfirmedException":
      return "not_confirmed";
    case "NotAuthorizedException":
    case "UserNotFoundException":
      return "bad_credentials";
    case "TooManyRequestsException":
    case "LimitExceededException":
    case "TooManyFailedAttemptsException":
      return "rate_limited";
    case "PasswordResetRequiredException":
      return "password_reset_required";
    case "InternalErrorException":
      return "service_unavailable";
    default:
      return "server_error";
  }
}

// Logs the Cognito error and sends only the mapped code.
export function cognitoErrorResponse(context: string, e: unknown): Response {
  logError(context, e);
  return errorResponse(cognitoErrorCode(e));
}
