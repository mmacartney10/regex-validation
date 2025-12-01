import yaml from "js-yaml";
import fs from "fs";
import path from "path";

interface RegexConfig {
  pattern: string;
  description: string;
  flags: string;
}

interface RegexConfigFile {
  validation: Record<string, any>;
  input_sanitization: Record<string, RegexConfig>;
  formatting: Record<string, any>;
  file_validation: Record<string, RegexConfig>;
  task_list: Record<string, RegexConfig>;
}

class RegexValidator {
  private config: RegexConfigFile;

  constructor() {
    // Load the YAML configuration
    const configPath = path.join(__dirname, "../regex-config.yaml");
    const configFile = fs.readFileSync(configPath, "utf8");
    this.config = yaml.load(configFile) as RegexConfigFile;
  }

  /**
   * Get a compiled regex from the configuration
   */
  getRegex(
    category: keyof RegexConfigFile,
    key: string,
    subKey?: string
  ): RegExp {
    let regexConfig: RegexConfig;

    if (subKey) {
      regexConfig = this.config[category][key][subKey] as RegexConfig;
    } else {
      regexConfig = this.config[category][key] as RegexConfig;
    }

    if (!regexConfig) {
      throw new Error(
        `Regex configuration not found: ${category}.${key}${
          subKey ? "." + subKey : ""
        }`
      );
    }

    return new RegExp(regexConfig.pattern, regexConfig.flags);
  }

  /**
   * Validate email address
   */
  validateEmail(email: string): boolean {
    const emailRegex = this.getRegex("validation", "email");
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   */
  validatePassword(password: string): boolean {
    const passwordRegex = this.getRegex("validation", "password");
    return passwordRegex.test(password);
  }

  /**
   * Validate UK phone number
   */
  validateUKPhone(phone: string): boolean {
    const phoneRegex = this.getRegex("validation", "phone", "uk");
    return phoneRegex.test(phone);
  }

  /**
   * Validate UK postcode
   */
  validateUKPostcode(postcode: string): boolean {
    const postcodeRegex = this.getRegex("validation", "postcode", "uk");
    return postcodeRegex.test(postcode);
  }

  /**
   * Sanitize HTML tags
   */
  sanitizeHtml(input: string): string {
    const htmlRegex = this.getRegex("input_sanitization", "html_tags");
    return input.replace(htmlRegex, "");
  }

  /**
   * Validate task ID format
   */
  validateTaskId(taskId: string): boolean {
    const taskIdRegex = this.getRegex("task_list", "task_id");
    return taskIdRegex.test(taskId);
  }

  /**
   * Check if file has valid image extension
   */
  isValidImageFile(filename: string): boolean {
    const imageRegex = this.getRegex("file_validation", "image_extensions");
    return imageRegex.test(filename);
  }

  /**
   * Get all available regex patterns for debugging
   */
  getAllPatterns(): Record<string, any> {
    return this.config;
  }
}

export default RegexValidator;

// Example usage:
// const validator = new RegexValidator();
//
// console.log(validator.validateEmail('test@example.com')); // true
// console.log(validator.validatePassword('MyPass123!')); // true
// console.log(validator.validateUKPhone('07123456789')); // true
// console.log(validator.sanitizeHtml('<p>Hello <script>alert("xss")</script> World</p>')); // Hello  World
// console.log(validator.validateTaskId('TASK-12345')); // true
