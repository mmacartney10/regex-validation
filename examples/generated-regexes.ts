// Auto-generated file - do not edit directly
// Generated from regex-config.yaml

export const VALIDATION_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)\s?(\d[A-Z]{2})$/i;
// UK postcode validation

// Backward compatibility lookup map
export const REGEX_MAP = {
  "validation.postcode": VALIDATION_POSTCODE,
} as const;

// Helper function to get regex by path (for backward compatibility)
export const getRegexByPath = (
  category: string,
  key: string,
  subKey?: string
): RegExp => {
  const path = subKey ? `${category}.${key}.${subKey}` : `${category}.${key}`;
  const regex = REGEX_MAP[path as keyof typeof REGEX_MAP];

  if (!regex) {
    throw new Error(`Regex configuration not found: ${path}`);
  }

  return regex;
};
