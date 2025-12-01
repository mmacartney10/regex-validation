// Use pre-compiled regexes generated at build time
import {
  getRegexByPath,
  VALIDATION_POSTCODE_UK,
} from "../scripts/generate-regexes";

// Option 1: Use direct imports (fastest)
export const validatePostcode = (postcode: string): boolean => {
  return VALIDATION_POSTCODE_UK.test(postcode);
};

// Option 2: Use the helper function (maintains API compatibility)
export const validatePostcodeCompatible = (postcode: string): boolean => {
  const postcodeRegex = getRegexByPath("validation", "postcode", "uk");
  return postcodeRegex.test(postcode);
};

// For other validation functions, you can do similar optimizations
// Example with direct import (recommended for best performance):
// export const validateEmail = (email: string): boolean => {
//   return VALIDATION_EMAIL.test(email);
// };
