interface Judge0ExecutionResult {
  stdout: string;
  stderr: string;
  compile_output: string;
  exit_code: number;
  exit_signal: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string;
  memory: string;
}

interface TestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  executionTime: number;
  error?: string;
}

export class Judge0Service {
  // Judge0 API endpoint - can be self-hosted or cloud
  private static readonly JUDGE0_URL = import.meta.env.VITE_JUDGE0_URL || "https://judge0-ce.p.rapidapi.com";
  private static readonly JUDGE0_API_KEY = import.meta.env.VITE_JUDGE0_API_KEY || "";
  
  // Language ID mappings for Judge0
  private static readonly LANGUAGE_IDS = {
    python: 71,      // Python 3.8.1
    java: 62,        // Java 14.0.1
    cpp: 54,         // C++ 9.2.0
    c: 50,           // C 9.2.0
    javascript: 63   // JavaScript (Node.js 12.14.0)
  };

  private static readonly LANGUAGE_VERSIONS = {
    python: "3.8.1",
    java: "14.0.1",
    cpp: "9.2.0",
    c: "9.2.0",
    javascript: "12.14.0"
  };

  private static readonly FILE_EXTENSIONS = {
    python: "py",
    java: "java",
    cpp: "cpp",
    c: "c",
    javascript: "js"
  };

  /**
   * Submit code to Judge0 for execution
   */
  static async executeCode(
    language: string,
    code: string,
    testInput: string
  ): Promise<Judge0ExecutionResult> {
    const languageId = this.LANGUAGE_IDS[language as keyof typeof this.LANGUAGE_IDS];
    
    if (!languageId) {
      throw new Error(`Unsupported language: ${language}`);
    }

    const payload = {
      language_id: languageId,
      source_code: code,
      stdin: testInput,
      cpu_time_limit: 5,
      memory_limit: 128000
    };

    try {
      const response = await fetch(`${this.JUDGE0_URL}/submissions?wait=true`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.JUDGE0_API_KEY && { 'X-RapidAPI-Key': this.JUDGE0_API_KEY }),
          ...(this.JUDGE0_API_KEY && { 'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com' })
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Judge0 API error: ${response.status} ${response.statusText}`);
      }

      const result: Judge0ExecutionResult = await response.json();
      return result;
    } catch (error) {
      console.error('Error executing code with Judge0:', error);
      throw error;
    }
  }

  /**
   * Run code against multiple test cases
   */
  static async runTestCases(
    language: string,
    code: string,
    testCases: Array<{ input: string; expectedOutput: string }>
  ): Promise<TestCaseResult[]> {
    const results: TestCaseResult[] = [];

    // Quick empty/template detection
    const userCode = code || '';
    if (!userCode.trim() || this.isEmptyOrTemplateCode(userCode, language)) {
      return testCases.map(testCase => ({
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: 'No solution provided - code appears to be empty or just template',
        passed: false,
        executionTime: 0,
        error: 'Empty Solution'
      }));
    }

    // Validate code syntax
    const validation = this.validateCodeSyntax(code, language);
    if (!validation.valid) {
      return testCases.map(testCase => ({
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: `Code validation failed: ${validation.errors.join(', ')}`,
        passed: false,
        executionTime: 0,
        error: 'Invalid Code'
      }));
    }

    for (const testCase of testCases) {
      const startTime = Date.now();
      
      try {
        const executionResult = await this.executeCode(language, code, testCase.input);
        const executionTime = Date.now() - startTime;
        
        // Extract actual output
        const actualOutput = executionResult.stdout || '';
        const cleanActualOutput = actualOutput.trim();
        const cleanExpectedOutput = testCase.expectedOutput.trim();
        
        // Check for compilation errors
        if (executionResult.compile_output && executionResult.compile_output.trim()) {
          results.push({
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput: executionResult.compile_output,
            passed: false,
            executionTime,
            error: 'Compilation Error'
          });
          continue;
        }

        // Check for runtime errors
        if (executionResult.status.id !== 3) { // Status 3 = Accepted
          const errorOutput = executionResult.stderr || `Status: ${executionResult.status.description}`;
          results.push({
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput: errorOutput,
            passed: false,
            executionTime,
            error: 'Runtime Error'
          });
          continue;
        }

        // Check for empty output
        if (cleanExpectedOutput && !cleanActualOutput) {
          results.push({
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput: '(no output)',
            passed: false,
            executionTime,
            error: 'No Output'
          });
          continue;
        }

        // Compare outputs
        const passed = this.compareOutputs(cleanActualOutput, cleanExpectedOutput);
        
        results.push({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: cleanActualOutput,
          passed,
          executionTime,
          error: passed ? undefined : 'Wrong Answer'
        });

      } catch (error) {
        const executionTime = Date.now() - startTime;
        results.push({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          passed: false,
          executionTime,
          error: 'Execution Error'
        });
      }
    }

    return results;
  }

  /**
   * Get available languages
   */
  static getAvailableLanguages() {
    return Object.keys(this.LANGUAGE_IDS).map(lang => ({
      id: lang,
      name: lang.charAt(0).toUpperCase() + lang.slice(1),
      version: this.LANGUAGE_VERSIONS[lang as keyof typeof this.LANGUAGE_VERSIONS],
      extension: this.FILE_EXTENSIONS[lang as keyof typeof this.FILE_EXTENSIONS]
    }));
  }

  /**
   * Check if code is empty or just template
   */
  private static isEmptyOrTemplateCode(code: string, language: string): boolean {
    const cleanCode = code.trim();
    
    const templatePatterns = {
      python: ['pass', '# Write your solution here', '# Your code here'],
      java: ['// Your code here', '// Write your solution here'],
      cpp: ['// Your code here', '// Write your solution here'],
      c: ['// Your code here', '// Write your solution here'],
      javascript: ['// Your code here', '// Write your solution here']
    };

    const patterns = templatePatterns[language as keyof typeof templatePatterns] || [];
    
    for (const pattern of patterns) {
      if (cleanCode.includes(pattern) && cleanCode.replace(/\s+/g, ' ').length < 50) {
        return true;
      }
    }

    const meaningfulCodeLength = cleanCode.replace(/\s+|\n+|\t+/g, '').length;
    if (meaningfulCodeLength < 10) {
      return true;
    }

    return false;
  }

  /**
   * Compare outputs with normalization
   */
  private static compareOutputs(actual: string, expected: string): boolean {
    if (actual === expected) {
      return true;
    }

    const normalizeOutput = (output: string) => {
      return output
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n')
        .trim();
    };

    const normalizedActual = normalizeOutput(actual);
    const normalizedExpected = normalizeOutput(expected);

    if (normalizedActual === normalizedExpected) {
      return true;
    }

    // For numeric outputs
    if (/^[\d\s\-\.\,]+$/.test(expected.trim())) {
      try {
        const actualNums = actual.trim().split(/\s+/).map(s => parseFloat(s));
        const expectedNums = expected.trim().split(/\s+/).map(s => parseFloat(s));
        
        if (actualNums.length === expectedNums.length) {
          return actualNums.every((num, i) => 
            Math.abs(num - expectedNums[i]) < 1e-9
          );
        }
      } catch {
        // Fall through
      }
    }

    return false;
  }

  /**
   * Validate code syntax
   */
  static validateCodeSyntax(code: string, language: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!code.trim()) {
      errors.push('Code cannot be empty');
      return { valid: false, errors };
    }

    if (this.isEmptyOrTemplateCode(code, language)) {
      errors.push('Please provide a complete solution, not just template code');
      return { valid: false, errors };
    }

    return { valid: errors.length === 0, errors };
  }
}

export const judge0Service = Judge0Service;
