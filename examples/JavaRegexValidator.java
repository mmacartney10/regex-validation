package com.example.regexvalidator;

import org.yaml.snakeyaml.Yaml;
import java.io.InputStream;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;
import java.util.concurrent.ConcurrentHashMap;

public class RegexValidator {
    private Map<String, Object> config;
    private final Map<String, Pattern> compiledPatterns = new ConcurrentHashMap<>();

    public RegexValidator() {
        loadConfiguration();
    }

    /**
     * Load the YAML configuration file
     */
    @SuppressWarnings("unchecked")
    private void loadConfiguration() {
        try {
            Yaml yaml = new Yaml();
            InputStream inputStream = this.getClass()
                .getClassLoader()
                .getResourceAsStream("regex-config.yaml");
            
            if (inputStream == null) {
                throw new RuntimeException("Could not find regex-config.yaml in classpath");
            }
            
            config = yaml.load(inputStream);
        } catch (Exception e) {
            throw new RuntimeException("Failed to load regex configuration", e);
        }
    }

    /**
     * Get a compiled Pattern from the configuration
     */
    @SuppressWarnings("unchecked")
    public Pattern getPattern(String category, String key, String subKey) {
        String cacheKey = category + "." + key + (subKey != null ? "." + subKey : "");
        
        return compiledPatterns.computeIfAbsent(cacheKey, k -> {
            try {
                Map<String, Object> categoryMap = (Map<String, Object>) config.get(category);
                if (categoryMap == null) {
                    throw new IllegalArgumentException("Category not found: " + category);
                }
                
                Object regexConfig;
                if (subKey != null) {
                    Map<String, Object> keyMap = (Map<String, Object>) categoryMap.get(key);
                    regexConfig = keyMap.get(subKey);
                } else {
                    regexConfig = categoryMap.get(key);
                }
                
                if (regexConfig == null) {
                    throw new IllegalArgumentException("Regex configuration not found: " + cacheKey);
                }
                
                Map<String, String> regexMap = (Map<String, String>) regexConfig;
                String pattern = regexMap.get("pattern");
                String flags = regexMap.get("flags");
                
                int javaFlags = convertFlags(flags);
                return Pattern.compile(pattern, javaFlags);
                
            } catch (PatternSyntaxException e) {
                throw new RuntimeException("Invalid regex pattern for: " + cacheKey, e);
            }
        });
    }

    /**
     * Overloaded method for patterns without subkey
     */
    public Pattern getPattern(String category, String key) {
        return getPattern(category, key, null);
    }

    /**
     * Convert string flags to Java Pattern flags
     */
    private int convertFlags(String flags) {
        if (flags == null || flags.isEmpty()) {
            return 0;
        }
        
        int javaFlags = 0;
        
        if (flags.contains("i")) {
            javaFlags |= Pattern.CASE_INSENSITIVE;
        }
        if (flags.contains("m")) {
            javaFlags |= Pattern.MULTILINE;
        }
        if (flags.contains("s")) {
            javaFlags |= Pattern.DOTALL;
        }
        if (flags.contains("x")) {
            javaFlags |= Pattern.COMMENTS;
        }
        if (flags.contains("g")) {
            // Global flag is handled differently in Java - we don't need a flag for it
            // The application logic should handle multiple matches
        }
        
        return javaFlags;
    }

    /**
     * Validate email address
     */
    public boolean validateEmail(String email) {
        if (email == null) return false;
        Pattern emailPattern = getPattern("validation", "email");
        return emailPattern.matcher(email).matches();
    }

    /**
     * Validate password strength
     */
    public boolean validatePassword(String password) {
        if (password == null) return false;
        Pattern passwordPattern = getPattern("validation", "password");
        return passwordPattern.matcher(password).matches();
    }

    /**
     * Validate UK phone number
     */
    public boolean validateUKPhone(String phone) {
        if (phone == null) return false;
        Pattern phonePattern = getPattern("validation", "phone", "uk");
        return phonePattern.matcher(phone).matches();
    }

    /**
     * Validate UK postcode
     */
    public boolean validateUKPostcode(String postcode) {
        if (postcode == null) return false;
        Pattern postcodePattern = getPattern("validation", "postcode", "uk");
        return postcodePattern.matcher(postcode).matches();
    }

    /**
     * Sanitize HTML tags
     */
    public String sanitizeHtml(String input) {
        if (input == null) return null;
        Pattern htmlPattern = getPattern("input_sanitization", "html_tags");
        return htmlPattern.matcher(input).replaceAll("");
    }

    /**
     * Validate task ID format
     */
    public boolean validateTaskId(String taskId) {
        if (taskId == null) return false;
        Pattern taskIdPattern = getPattern("task_list", "task_id");
        return taskIdPattern.matcher(taskId).matches();
    }

    /**
     * Check if file has valid image extension
     */
    public boolean isValidImageFile(String filename) {
        if (filename == null) return false;
        Pattern imagePattern = getPattern("file_validation", "image_extensions");
        return imagePattern.matcher(filename).find();
    }

    /**
     * Validate priority level
     */
    public boolean validatePriorityLevel(String priority) {
        if (priority == null) return false;
        Pattern priorityPattern = getPattern("task_list", "priority_level");
        return priorityPattern.matcher(priority).matches();
    }

    /**
     * Check for potential SQL injection patterns
     */
    public boolean containsSqlInjectionPattern(String input) {
        if (input == null) return false;
        Pattern sqlPattern = getPattern("input_sanitization", "sql_injection");
        return sqlPattern.matcher(input).find();
    }

    /**
     * Check for potential XSS patterns
     */
    public boolean containsXssPattern(String input) {
        if (input == null) return false;
        Pattern xssPattern = getPattern("input_sanitization", "xss_basic");
        return xssPattern.matcher(input).find();
    }

    /**
     * Get the raw configuration for debugging
     */
    public Map<String, Object> getConfiguration() {
        return config;
    }
}

/* Example usage:
public class ExampleUsage {
    public static void main(String[] args) {
        RegexValidator validator = new RegexValidator();
        
        System.out.println(validator.validateEmail("test@example.com")); // true
        System.out.println(validator.validatePassword("MyPass123!")); // true
        System.out.println(validator.validateUKPhone("07123456789")); // true
        System.out.println(validator.sanitizeHtml("<p>Hello <script>alert('xss')</script> World</p>")); // Hello  World
        System.out.println(validator.validateTaskId("TASK-12345")); // true
        System.out.println(validator.isValidImageFile("photo.jpg")); // true
        System.out.println(validator.validatePriorityLevel("high")); // true
    }
}
*/
