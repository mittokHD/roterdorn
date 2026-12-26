// Centralised validation schemas for API route inputs.
// Provides consistent error messages and type-safe output objects.

import { DEFAULT_LOCALE, getDictionary, type Locale } from "./i18n";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult<T> {
  success: true;
  data: T;
  errors: [];
}

export interface ValidationFailure {
  success: false;
  data: undefined;
  errors: ValidationError[];
}

export type ParseResult<T> = ValidationResult<T> | ValidationFailure;

function fail(errors: ValidationError[]): ValidationFailure {
  return { success: false, data: undefined, errors };
}

// ─── Comment ──────────────────────────────────

export interface CommentInput {
  text: string;
  rezensionId: string;
  website: string; // honeypot — must be empty string
}

export function parseComment(body: unknown, locale: Locale = DEFAULT_LOCALE): ParseResult<CommentInput> {
  const messages = getDictionary(locale).api;
  if (!body || typeof body !== "object") {
    return fail([{ field: "body", message: messages.invalidRequest }]);
  }

  const { text, rezensionId, website } = body as Record<string, unknown>;
  const errors: ValidationError[] = [];

  if (typeof text !== "string" || text.trim().length < 3) {
    errors.push({
      field: "text",
      message: messages.commentTooShort,
    });
  } else if (text.trim().length > 1000) {
    errors.push({
      field: "text",
      message: messages.commentTooLong,
    });
  }

  if (typeof rezensionId !== "string" || !/^[a-z0-9]{1,40}$/i.test(rezensionId.trim())) {
    errors.push({ field: "rezensionId", message: messages.invalidReviewId });
  }

  if (errors.length > 0) return fail(errors);

  return {
    success: true,
    errors: [],
    data: {
      text: (text as string).trim(),
      rezensionId: (rezensionId as string).trim(),
      website: typeof website === "string" ? website : "",
    },
  };
}

// ─── Auth: Login ──────────────────────────────

export interface LoginInput {
  identifier: string;
  password: string;
}

export function parseLogin(body: unknown, locale: Locale = DEFAULT_LOCALE): ParseResult<LoginInput> {
  const messages = getDictionary(locale).api;
  if (!body || typeof body !== "object") {
    return fail([{ field: "body", message: messages.invalidRequest }]);
  }

  const { identifier, password } = body as Record<string, unknown>;
  const errors: ValidationError[] = [];

  if (typeof identifier !== "string" || identifier.trim().length === 0) {
    errors.push({ field: "identifier", message: messages.identifierMissing });
  }

  if (typeof password !== "string" || password.length < 6) {
    errors.push({ field: "password", message: messages.passwordTooShort });
  }

  if (errors.length > 0) return fail(errors);

  return {
    success: true,
    errors: [],
    data: {
      identifier: (identifier as string).trim(),
      password: password as string,
    },
  };
}

// ─── Auth: Register ───────────────────────────

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export function parseRegister(body: unknown, locale: Locale = DEFAULT_LOCALE): ParseResult<RegisterInput> {
  const messages = getDictionary(locale).api;
  if (!body || typeof body !== "object") {
    return fail([{ field: "body", message: messages.invalidRequest }]);
  }

  const { username, email, password } = body as Record<string, unknown>;
  const errors: ValidationError[] = [];

  if (typeof username !== "string" || username.trim().length < 3) {
    errors.push({ field: "username", message: messages.usernameTooShort });
  } else if (username.trim().length > 30) {
    errors.push({ field: "username", message: messages.usernameTooLong });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof email !== "string" || !emailRegex.test(email)) {
    errors.push({ field: "email", message: messages.invalidEmail });
  }

  if (typeof password !== "string" || password.length < 6) {
    errors.push({ field: "password", message: messages.passwordTooShort });
  }

  if (errors.length > 0) return fail(errors);

  return {
    success: true,
    errors: [],
    data: {
      username: (username as string).trim(),
      email: (email as string).trim().toLowerCase(),
      password: password as string,
    },
  };
}
