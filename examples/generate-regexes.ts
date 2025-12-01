#!/usr/bin/env node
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

const generateRegexes = () => {
  // Read the YAML config
  const configPath = path.join(__dirname, "../regex-config.yaml");
  const configFile = fs.readFileSync(configPath, "utf8");
  const config = yaml.load(configFile) as RegexConfigFile;

  // Generate TypeScript code
  let output = `// Auto-generated file - do not edit directly
// Generated from regex-config.yaml

`;

  const generateRegexForCategory = (
    categoryName: string,
    category: Record<string, any>,
    prefix = ""
  ): string => {
    let code = "";

    for (const [key, value] of Object.entries(category)) {
      if (
        value &&
        typeof value === "object" &&
        "pattern" in value &&
        "flags" in value
      ) {
        // This is a regex config
        const regexConfig = value as RegexConfig;
        const constName = `${prefix}${categoryName}_${key}`
          .toUpperCase()
          .replace(/[^A-Z0-9_]/g, "_");
        code += `export const ${constName} = /${regexConfig.pattern}/${regexConfig.flags};\n`;
        code += `// ${regexConfig.description}\n\n`;
      } else if (typeof value === "object") {
        // This is a nested object, recurse
        code += generateRegexForCategory(
          key,
          value,
          `${prefix}${categoryName}_`
        );
      }
    }

    return code;
  };

  // Generate regexes for each category
  for (const [categoryName, category] of Object.entries(config)) {
    if (typeof category === "object") {
      output += generateRegexForCategory(categoryName, category);
    }
  }

  // Add a lookup map for backward compatibility
  output += `
// Backward compatibility lookup map
export const REGEX_MAP = {
`;

  const generateMapForCategory = (
    categoryName: string,
    category: Record<string, any>,
    prefix = ""
  ): string => {
    let code = "";

    for (const [key, value] of Object.entries(category)) {
      if (
        value &&
        typeof value === "object" &&
        "pattern" in value &&
        "flags" in value
      ) {
        const constName = `${prefix}${categoryName}_${key}`
          .toUpperCase()
          .replace(/[^A-Z0-9_]/g, "_");
        const path = `${categoryName}.${key}${
          prefix ? `.${prefix.slice(0, -1)}` : ""
        }`;
        code += `  "${path}": ${constName},\n`;
      } else if (typeof value === "object") {
        code += generateMapForCategory(key, value, `${prefix}${categoryName}_`);
      }
    }

    return code;
  };

  for (const [categoryName, category] of Object.entries(config)) {
    if (typeof category === "object") {
      output += generateMapForCategory(categoryName, category);
    }
  }

  output += `} as const;

// Helper function to get regex by path (for backward compatibility)
export const getRegexByPath = (category: string, key: string, subKey?: string): RegExp => {
  const path = subKey ? \`\${category}.\${key}.\${subKey}\` : \`\${category}.\${key}\`;
  const regex = REGEX_MAP[path as keyof typeof REGEX_MAP];
  
  if (!regex) {
    throw new Error(\`Regex configuration not found: \${path}\`);
  }
  
  return regex;
};
`;

  // Write the generated file
  const outputPath = path.join(__dirname, "../src/generated-regexes.ts");
  fs.writeFileSync(outputPath, output);

  console.log(`✅ Generated regexes written to ${outputPath}`);
};

generateRegexes();
