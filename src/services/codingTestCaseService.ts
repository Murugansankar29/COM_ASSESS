/**
 * Enhanced Coding Test Case Service
 * Generates comprehensive, validated test cases for coding problems
 * Ensures quality and consistency across multiple college students
 */

export interface TestCase {
  input: string;
  expectedOutput: string;
  isPublic: boolean;
  category: 'basic' | 'intermediate' | 'edge' | 'large' | 'stress';
  description: string;
}

export interface CodingProblem {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  testCases: TestCase[];
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  pattern: string;
  functionSpec: {
    name: string;
    args: Array<{ name: string; type: string }>;
    returnType: string;
  };
}

export class CodingTestCaseService {
  /**
   * Generate comprehensive test cases for Two Sum problem
   */
  static generateTwoSumTestCases(): TestCase[] {
    return [
      // Basic Cases (Public) - Simple, straightforward
      {
        input: "4\n2 7 11 15\n9",
        expectedOutput: "0 1",
        isPublic: true,
        category: 'basic',
        description: 'Simple case with positive numbers'
      },
      {
        input: "3\n3 2 4\n6",
        expectedOutput: "1 2",
        isPublic: true,
        category: 'basic',
        description: 'Basic case with unordered array'
      },
      {
        input: "2\n1 2\n3",
        expectedOutput: "0 1",
        isPublic: true,
        category: 'basic',
        description: 'Minimum size array'
      },

      // Intermediate Cases (Hidden) - More complex scenarios
      {
        input: "5\n-1 0 1 2 -1\n0",
        expectedOutput: "0 2",
        isPublic: false,
        category: 'intermediate',
        description: 'Negative numbers with zero target'
      },
      {
        input: "4\n3 3 4\n6",
        expectedOutput: "0 1",
        isPublic: false,
        category: 'intermediate',
        description: 'Duplicate elements'
      },
      {
        input: "6\n-10 -8 -2 1 0 2\n0",
        expectedOutput: "0 4",
        isPublic: false,
        category: 'intermediate',
        description: 'Mixed positive and negative'
      },

      // Edge Cases (Hidden) - Boundary conditions
      {
        input: "2\n1000000000 1000000000\n2000000000",
        expectedOutput: "0 1",
        isPublic: false,
        category: 'edge',
        description: 'Large number values'
      },
      {
        input: "3\n1 1 1\n2",
        expectedOutput: "0 1",
        isPublic: false,
        category: 'edge',
        description: 'All same elements'
      },
      {
        input: "5\n-1000000000 -1000000000 0 1000000000 1000000000\n0",
        expectedOutput: "0 2",
        isPublic: false,
        category: 'edge',
        description: 'Extreme values (min and max)'
      },

      // Stress Test (Hidden) - Large input
      {
        input: "100\n" + Array.from({ length: 100 }, (_, i) => i - 50).join(' ') + "\n0",
        expectedOutput: "25 75",
        isPublic: false,
        category: 'large',
        description: 'Large array with 100 elements'
      }
    ];
  }

  /**
   * Generate comprehensive test cases for Longest Common Subsequence
   */
  static generateLCSTestCases(): TestCase[] {
    return [
      // Basic Cases (Public)
      {
        input: "abcde\nace",
        expectedOutput: "3",
        isPublic: true,
        category: 'basic',
        description: 'Simple LCS example'
      },
      {
        input: "abc\ndef",
        expectedOutput: "0",
        isPublic: true,
        category: 'basic',
        description: 'No common subsequence'
      },
      {
        input: "a\na",
        expectedOutput: "1",
        isPublic: true,
        category: 'basic',
        description: 'Single character match'
      },

      // Intermediate Cases (Hidden)
      {
        input: "abcd\nacbd",
        expectedOutput: "3",
        isPublic: false,
        category: 'intermediate',
        description: 'Rearranged characters'
      },
      {
        input: "aggtab\ngxtxayb",
        expectedOutput: "5",
        isPublic: false,
        category: 'intermediate',
        description: 'Longer strings with multiple matches'
      },
      {
        input: "AGGTAB\nGXTXAYB",
        expectedOutput: "5",
        isPublic: false,
        category: 'intermediate',
        description: 'Case-sensitive comparison'
      },

      // Edge Cases (Hidden)
      {
        input: "xyz\nzyx",
        expectedOutput: "1",
        isPublic: false,
        category: 'edge',
        description: 'Reversed strings'
      },
      {
        input: "a\n",
        expectedOutput: "0",
        isPublic: false,
        category: 'edge',
        description: 'Empty second string'
      },
      {
        input: "\na",
        expectedOutput: "0",
        isPublic: false,
        category: 'edge',
        description: 'Empty first string'
      },

      // Stress Test (Hidden)
      {
        input: "abcdefghijklmnopqrstuvwxyz\nzyxwvutsrqponmlkjihgfedcba",
        expectedOutput: "1",
        isPublic: false,
        category: 'large',
        description: 'Long strings with minimal common subsequence'
      }
    ];
  }

  /**
   * Generate comprehensive test cases for 3Sum problem
   */
  static generate3SumTestCases(): TestCase[] {
    return [
      // Basic Cases (Public)
      {
        input: "6\n-1 0 1 2 -1 -4\n0",
        expectedOutput: "[-1,-1,2]\n[-1,0,1]",
        isPublic: true,
        category: 'basic',
        description: 'Classic 3Sum example'
      },
      {
        input: "3\n0 0 0\n0",
        expectedOutput: "[0,0,0]",
        isPublic: true,
        category: 'basic',
        description: 'All zeros'
      },
      {
        input: "4\n-2 0 1 1\n0",
        expectedOutput: "[-2,0,2]\n[-2,1,1]",
        isPublic: true,
        category: 'basic',
        description: 'Simple triplets'
      },

      // Intermediate Cases (Hidden)
      {
        input: "7\n-1 -1 -1 0 1 2 3\n0",
        expectedOutput: "[-1,-1,2]\n[-1,0,1]",
        isPublic: false,
        category: 'intermediate',
        description: 'Multiple duplicates'
      },
      {
        input: "5\n-4 -2 -2 -2 0\n-6",
        expectedOutput: "[-4,-2,0]",
        isPublic: false,
        category: 'intermediate',
        description: 'Negative target'
      },
      {
        input: "6\n1000000 1000000 1000000 -1000000 -1000000 -1000000\n0",
        expectedOutput: "[-1000000,1000000,0]",
        isPublic: false,
        category: 'intermediate',
        description: 'Large values'
      },

      // Edge Cases (Hidden)
      {
        input: "3\n-1 -1 -1\n-3",
        expectedOutput: "[-1,-1,-1]",
        isPublic: false,
        category: 'edge',
        description: 'All same negative numbers'
      },
      {
        input: "3\n1 1 1\n3",
        expectedOutput: "[1,1,1]",
        isPublic: false,
        category: 'edge',
        description: 'All same positive numbers'
      },
      {
        input: "4\n0 0 0 0\n0",
        expectedOutput: "[0,0,0]",
        isPublic: false,
        category: 'edge',
        description: 'All zeros with target 0'
      },

      // Stress Test (Hidden)
      {
        input: "50\n" + Array.from({ length: 50 }, (_, i) => i - 25).join(' ') + "\n0",
        expectedOutput: "Multiple triplets",
        isPublic: false,
        category: 'large',
        description: 'Large array with 50 elements'
      }
    ];
  }

  /**
   * Validate test case format and consistency
   */
  static validateTestCases(testCases: TestCase[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check total count
    if (testCases.length !== 10) {
      errors.push(`Expected 10 test cases, got ${testCases.length}`);
    }

    // Check public/hidden split
    const publicCount = testCases.filter(tc => tc.isPublic).length;
    const hiddenCount = testCases.filter(tc => !tc.isPublic).length;

    if (publicCount !== 3) {
      errors.push(`Expected 3 public test cases, got ${publicCount}`);
    }
    if (hiddenCount !== 7) {
      errors.push(`Expected 7 hidden test cases, got ${hiddenCount}`);
    }

    // Check category distribution
    const categories = testCases.map(tc => tc.category);
    const basicCount = categories.filter(c => c === 'basic').length;
    const intermediateCount = categories.filter(c => c === 'intermediate').length;
    const edgeCount = categories.filter(c => c === 'edge').length;
    const largeCount = categories.filter(c => c === 'large').length;

    if (basicCount < 3) {
      errors.push(`Expected at least 3 basic cases, got ${basicCount}`);
    }
    if (intermediateCount < 3) {
      errors.push(`Expected at least 3 intermediate cases, got ${intermediateCount}`);
    }
    if (edgeCount < 3) {
      errors.push(`Expected at least 3 edge cases, got ${edgeCount}`);
    }
    if (largeCount < 1) {
      errors.push(`Expected at least 1 large/stress test case, got ${largeCount}`);
    }

    // Check for empty inputs/outputs
    testCases.forEach((tc, idx) => {
      if (!tc.input || tc.input.trim() === '') {
        errors.push(`Test case ${idx + 1}: Input is empty`);
      }
      if (!tc.expectedOutput || tc.expectedOutput.trim() === '') {
        errors.push(`Test case ${idx + 1}: Expected output is empty`);
      }
      if (!tc.description || tc.description.trim() === '') {
        errors.push(`Test case ${idx + 1}: Description is missing`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate enhanced coding problems with validated test cases
   */
  static generateEnhancedCodingProblems(): CodingProblem[] {
    return [
      {
        title: "Two Sum",
        description: "Given an array of integers and a target sum, return indices of two numbers that add up to the target. Each input has exactly one valid answer, and you cannot use the same element twice. The returned indices must be in ascending order.",
        inputFormat: "First line: integer n (array size)\nSecond line: n space-separated integers (array elements)\nThird line: integer target",
        outputFormat: "Two space-separated indices (0-indexed) in ascending order",
        constraints: "2 ≤ n ≤ 10^4\n-10^9 ≤ nums[i] ≤ 10^9\n-10^9 ≤ target ≤ 10^9\nExactly one valid answer exists",
        examples: [
          {
            input: "4\n2 7 11 15\n9",
            output: "0 1",
            explanation: "nums[0] + nums[1] = 2 + 7 = 9. Return [0, 1] (indices in ascending order)"
          },
          {
            input: "3\n3 2 4\n6",
            output: "1 2",
            explanation: "nums[1] + nums[2] = 2 + 4 = 6. Return [1, 2]"
          }
        ],
        testCases: this.generateTwoSumTestCases(),
        difficulty: 'easy',
        category: 'Arrays',
        pattern: 'Hash Map / Two Pointers',
        functionSpec: {
          name: 'two_sum',
          args: [
            { name: 'nums', type: 'number[]' },
            { name: 'target', type: 'number' }
          ],
          returnType: 'number[]'
        }
      },
      {
        title: "Longest Common Subsequence",
        description: "Find the length of the longest common subsequence (LCS) between two strings. A subsequence is derived from another string by deleting some or no elements without changing the order of the remaining elements. For example, 'ace' is a subsequence of 'abcde'.",
        inputFormat: "First line: string s1\nSecond line: string s2",
        outputFormat: "A single integer representing the length of the LCS",
        constraints: "1 ≤ len(s1), len(s2) ≤ 1000\nStrings contain only lowercase English letters",
        examples: [
          {
            input: "abcde\nace",
            output: "3",
            explanation: "The LCS is 'ace' with length 3. Other possible LCS: none of greater length"
          },
          {
            input: "abc\ndef",
            output: "0",
            explanation: "No common characters, so LCS length is 0"
          }
        ],
        testCases: this.generateLCSTestCases(),
        difficulty: 'hard',
        category: 'Dynamic Programming',
        pattern: 'DP / Memoization',
        functionSpec: {
          name: 'longest_common_subsequence',
          args: [
            { name: 's1', type: 'string' },
            { name: 's2', type: 'string' }
          ],
          returnType: 'number'
        }
      },
      {
        title: "3Sum",
        description: "Given an integer array nums, return all unique triplets [a, b, c] such that a + b + c = 0. The solution set must not contain duplicate triplets. Triplets should be sorted in ascending order.",
        inputFormat: "First line: integer n (array size)\nSecond line: n space-separated integers\nThird line: target sum (usually 0)",
        outputFormat: "Each line contains one triplet in format [a,b,c] sorted in ascending order. Triplets should be sorted lexicographically.",
        constraints: "3 ≤ n ≤ 3000\n-10^5 ≤ nums[i] ≤ 10^5\nNo duplicate triplets in output",
        examples: [
          {
            input: "6\n-1 0 1 2 -1 -4\n0",
            output: "[-1,-1,2]\n[-1,0,1]",
            explanation: "Two unique triplets found: [-1,-1,2] and [-1,0,1]"
          }
        ],
        testCases: this.generate3SumTestCases(),
        difficulty: 'medium',
        category: 'Arrays',
        pattern: 'Sorting + Two Pointers',
        functionSpec: {
          name: 'three_sum',
          args: [
            { name: 'nums', type: 'number[]' }
          ],
          returnType: 'number[][]'
        }
      }
    ];
  }
}

export const codingTestCaseService = new CodingTestCaseService();
