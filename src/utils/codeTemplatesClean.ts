import { CodingQuestion } from '../types';

export const generateTemplate = (language: string, _question?: CodingQuestion): string => {
  switch (language) {
    case 'python':
      return `# Write your solution here\n# Read input and print output\n`;

    case 'javascript':
      return `// Write your solution here\n// Read from stdin and print to stdout\n`;

    case 'cpp':
      return `// Write your solution here\n// Read from stdin and print to stdout\n`;

    case 'c':
      return `// Write your solution here\n// Read from stdin and print to stdout\n`;

    case 'java':
      return `// Write your solution here\n// Read from stdin and print to stdout\n`;

    default:
      return '';
  }
};
