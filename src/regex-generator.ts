#!/usr/bin/env node
import yaml from "js-yaml";
import fs from "fs";
import path from "path";
import capitalize from "lodash/capitalize";

interface RegexConfig {
  pattern: string;
  description: string;
  flags: string;
}

type RegexConfigFile = Record<string, RegexConfig>;

const processCategory = (name: string, categoryData: RegexConfig) => {
  return `// ${categoryData.description}
export const validate${capitalize(name)} = (${name}: string): boolean => {
  const regex = /${categoryData.pattern}/${categoryData.flags};
  return regex.test(${name});
};\n\n`;
};

const regexGenerator = () => {
  const configPath = path.join(__dirname, "../regex-config.yaml");
  const configFile = fs.readFileSync(configPath, "utf8");
  const config = yaml.load(configFile) as RegexConfigFile;

  let output = `// Auto-generated regex constants\n// Generated from regex-config.yaml\n\n`;

  for (const [categoryName, categoryData] of Object.entries(config)) {
    if (categoryData && typeof categoryData === "object") {
      output += processCategory(categoryName, categoryData);
    }
  }

  const outputPath = path.join(__dirname, "../dist/generated-regexes.ts");

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, output);

  console.log(`Generated regexes saved to: ${outputPath}`);
};

regexGenerator();
