# Shared YAML Regex Configuration

This project demonstrates how to create a shared YAML configuration file containing regex patterns that can be used in both frontend JavaScript/TypeScript and backend Java applications.

## Structure

```
├── regex-config.yaml           # Main configuration file with regex patterns
├── examples/
│   ├── javascript-usage.ts     # TypeScript/JavaScript usage example
│   ├── JavaRegexValidator.java # Java usage example
│   ├── package.json            # Node.js dependencies
│   └── pom.xml                 # Maven dependencies
└── README.md                   # This file
```

## Configuration File (`regex-config.yaml`)

The YAML file contains organized regex patterns with the following structure:

- **validation**: Email, password, phone, postcode validation
- **input_sanitization**: HTML tag removal, SQL injection, XSS detection
- **formatting**: Date formats, currency formats
- **file_validation**: File extension validation
- **task_list**: Application-specific patterns

Each regex entry includes:

- `pattern`: The actual regex pattern
- `description`: Human-readable description
- `flags`: Regex flags (i, g, m, etc.)

## JavaScript/TypeScript Usage

### Installation

```bash
cd examples
npm install
```

### Dependencies

- `js-yaml`: For parsing YAML files
- `@types/js-yaml`: TypeScript definitions

### Usage Example

```typescript
import RegexValidator from "./javascript-usage";

const validator = new RegexValidator();

// Validate email
console.log(validator.validateEmail("test@example.com")); // true

// Validate password
console.log(validator.validatePassword("MyPass123!")); // true

// Sanitize HTML
console.log(
  validator.sanitizeHtml('<p>Hello <script>alert("xss")</script> World</p>')
);
// Output: "Hello  World"

// Validate task ID
console.log(validator.validateTaskId("TASK-12345")); // true
```

## Java Usage

### Dependencies (Maven)

```xml
<dependency>
    <groupId>org.yaml</groupId>
    <artifactId>snakeyaml</artifactId>
    <version>2.2</version>
</dependency>
```

### Build and Run

```bash
cd examples
mvn clean compile
mvn exec:java -Dexec.mainClass="com.example.regexvalidator.ExampleUsage"
```

### Usage Example

```java
RegexValidator validator = new RegexValidator();

// Validate email
System.out.println(validator.validateEmail("test@example.com")); // true

// Validate password
System.out.println(validator.validatePassword("MyPass123!")); // true

// Sanitize HTML
System.out.println(validator.sanitizeHtml("<p>Hello <script>alert('xss')</script> World</p>"));
// Output: "Hello  World"

// Validate task ID
System.out.println(validator.validateTaskId("TASK-12345")); // true
```

## Key Features

### ✅ Cross-Platform Compatibility

- Same regex patterns work in both JavaScript and Java
- Consistent validation rules across frontend and backend

### ✅ Centralized Configuration

- Single source of truth for all regex patterns
- Easy to update and maintain

### ✅ Performance Optimization

- JavaScript: Regex compilation on-demand
- Java: Compiled patterns cached in ConcurrentHashMap

### ✅ Type Safety

- TypeScript interfaces for configuration structure
- Java generics for type-safe access

### ✅ Error Handling

- Graceful handling of missing patterns
- Clear error messages for debugging

## Adding New Patterns

1. Add your pattern to `regex-config.yaml`:

```yaml
new_category:
  pattern_name:
    pattern: "your-regex-pattern"
    description: "Description of what it validates"
    flags: "i" # optional flags
```

2. Add methods to both JavaScript and Java validators:

**JavaScript:**

```typescript
validateNewPattern(input: string): boolean {
  const regex = this.getRegex('new_category', 'pattern_name');
  return regex.test(input);
}
```

**Java:**

```java
public boolean validateNewPattern(String input) {
  if (input == null) return false;
  Pattern pattern = getPattern("new_category", "pattern_name");
  return pattern.matcher(input).matches();
}
```

## Best Practices

### Regex Pattern Guidelines

- Use double backslashes (`\\`) for escaping in YAML
- Test patterns in both JavaScript and Java environments
- Keep patterns as simple as possible while maintaining accuracy

### Flag Conversion

- `i` → Case insensitive (both JS and Java)
- `g` → Global (JS only, handle manually in Java)
- `m` → Multiline (both JS and Java)
- `s` → Dot matches newline (both JS and Java)

### Performance Considerations

- Compile patterns once and cache them
- Use specific patterns rather than overly broad ones
- Consider the performance impact of complex lookaheads

### Security Notes

- These patterns provide basic validation, not security
- Always sanitize inputs on the server side
- Use additional security measures beyond regex validation

## Testing

Add unit tests for both implementations:

**JavaScript (Jest):**

```typescript
describe("RegexValidator", () => {
  const validator = new RegexValidator();

  test("should validate email correctly", () => {
    expect(validator.validateEmail("test@example.com")).toBe(true);
    expect(validator.validateEmail("invalid-email")).toBe(false);
  });
});
```

**Java (JUnit):**

```java
@Test
public void testEmailValidation() {
    RegexValidator validator = new RegexValidator();
    assertTrue(validator.validateEmail("test@example.com"));
    assertFalse(validator.validateEmail("invalid-email"));
}
```

This approach gives you a maintainable, cross-platform solution for sharing regex patterns between your frontend and backend applications.
