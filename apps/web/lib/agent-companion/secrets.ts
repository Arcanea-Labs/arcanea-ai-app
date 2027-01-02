export interface SecretFinding {
  readonly kind: string;
  readonly length: number;
}

interface SecretRule {
  readonly kind: string;
  readonly pattern: RegExp;
}

const SECRET_RULES: readonly SecretRule[] = [
  {
    kind: "provider-api-key",
    pattern: /\bsk-[A-Za-z0-9_-]{12,}\b/gi,
  },
  {
    kind: "google-api-key",
    pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g,
  },
  {
    kind: "github-token",
    pattern:
      /\b(?:(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  },
  {
    kind: "slack-token",
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  },
  {
    kind: "aws-access-key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
  },
  {
    kind: "bearer-token",
    pattern: /\b(?:authorization\s*:\s*bearer|bearer)\s+[A-Za-z0-9._~+/=-]{16,}\b/gi,
  },
  {
    kind: "jwt-token",
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    kind: "private-key-block",
    pattern: /-----BEGIN\s+(?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/gi,
  },
  {
    kind: "database-url-credential",
    pattern:
      /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s]+@/gi,
  },
  {
    kind: "inline-secret-assignment",
    pattern:
      /\b(?:api[_-]?key|secret[_-]?key|access[_-]?token|refresh[_-]?token|service[_-]?role[_-]?key)\s*[:=]\s*["']?[A-Za-z0-9._-]{12,}/gi,
  },
];

/**
 * Inspect text for credential-like substrings.
 * Returns only metadata ({ kind, length }) and never returns the matched value.
 */
export function detectSecretFindings(input: string): SecretFinding[] {
  if (!input) return [];
  const findings: SecretFinding[] = [];
  for (const rule of SECRET_RULES) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null = rule.pattern.exec(input);
    while (match !== null) {
      findings.push({
        kind: rule.kind,
        length: match[0].length,
      });
      if (match.index === rule.pattern.lastIndex) {
        rule.pattern.lastIndex += 1;
      }
      match = rule.pattern.exec(input);
    }
  }
  return findings;
}

export function containsCredentialLikeText(input: string): boolean {
  return detectSecretFindings(input).length > 0;
}
