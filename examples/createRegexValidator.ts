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

const getRegexConfig = (): RegexConfigFile => {
  const configPath = path.join(__dirname, "../regex-config.yaml");
  const configFile = fs.readFileSync(configPath, "utf8");
  return yaml.load(configFile) as RegexConfigFile;
};

const getRegex = (
  category: keyof RegexConfigFile,
  key: string,
  subKey?: string
): RegExp => {
  const config = getRegexConfig();
  let regexConfig: RegexConfig;

  if (subKey) {
    regexConfig = config[category][key][subKey] as RegexConfig;
  } else {
    regexConfig = config[category][key] as RegexConfig;
  }

  if (!regexConfig) {
    throw new Error(
      `Regex configuration not found: ${category}.${key}${
        subKey ? "." + subKey : ""
      }`
    );
  }

  return new RegExp(regexConfig.pattern, regexConfig.flags);
};

export const validatePostcode = (postcode: string): boolean => {
  const postcodeRegex = getRegex("validation", "postcode", "uk");
  return postcodeRegex.test(postcode);
};
