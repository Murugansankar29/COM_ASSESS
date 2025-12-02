import { CodingQuestion } from '../types';

// Minimal, clean template generator for supported languages.
const mapJavaType = (t: string): string => {
  switch (t) {
    case 'number': return 'int';
    case 'number[]': return 'int[]';
    case 'string': return 'String';
    case 'string[]': return 'String[]';
    case 'boolean': return 'boolean';
    case 'boolean[]': return 'boolean[]';
    case 'void': return 'void';
    // Replace the entire file with a minimal, single-version implementation to avoid duplication.
    import { CodingQuestion } from '../types';

    export const generateTemplate = (language: string, question?: CodingQuestion): string => {
      const spec = question?.functionSpec;
      const name = spec?.name || 'solve';
      switch (language) {
        case 'python':
          return `def ${name}(${(spec?.args || []).map(a=>a.name).join(', ')}):\n    # GEMINI: implement here\n    return None\n\nif __name__ == '__main__':\n    pass\n`;
        case 'javascript':
          return `function ${name}(${(spec?.args || []).map(a=>a.name).join(', ')}) {\n  // GEMINI: implement here\n  return null;\n}\n`;
        case 'cpp':
          return `#include <bits/stdc++.h>\nusing namespace std;\n\n${(spec?.returnType)||'int'} ${name}(${(spec?.args||[]).map(a=>a.type+' '+a.name).join(', ')}) {\n  // GEMINI: implement here\n  return 0;\n}\n\nint main(){ return 0; }\n`;
        case 'c':
          return `#include <stdio.h>\n
    default: return 'Object';
        case 'java':
          return `public class Solution {\n  static ${(spec?.returnType)||'int'} ${name}(${(spec?.args||[]).map(a=>a.type+' '+a.name).join(', ')}){\n    // GEMINI: implement here\n    return 0;\n  }\n  public static void main(String[] args){}\n}\n`;
        default:
          return '';
      }
    };
  }
};


const getDefaultReturn = (type: string): string => {
  switch (type) {
    case 'int': return '0';
    case 'boolean': return 'false';
    case 'string': return '""';
    case 'void': return '';
    default: return 'null';
  }
};

export const generateTemplate = (language: string, question?: CodingQuestion): string => {
  const spec = question?.functionSpec;
  const argList = (spec?.args || []).map(a => a.name).join(', ');
  
  // Helper to map types to C++ types
  const mapCppType = (t: string): string => {
    switch (t) {
      case 'number': 
      case 'int': return 'int';
      case 'number[]': return 'vector<int>';
      case 'string': return 'string';
      case 'string[]': return 'vector<string>';
      case 'boolean': return 'bool';
      case 'boolean[]': return 'vector<bool>';
      case 'void': return 'void';
      default: return 'auto';
    }
  };

  switch (language) {
    case 'cpp': {
      // For C++, create modern template with vectors and iostream
      const returnType = spec ? mapCppType(spec.returnType) : 'int';
      const params = spec 
        ? (spec.args || []).map(a => `${mapCppType(a.type)} ${a.name}`).join(', ')
        : '';
      const functionName = spec ? spec.name : 'solve';

      // Choose a sensible default return based on the return type
      let defaultReturn: string | null = '0';
      if (returnType === 'string') defaultReturn = '""';
      else if (returnType === 'bool') defaultReturn = 'false';
      else if (returnType === 'void') defaultReturn = null;
      else if (returnType.startsWith('vector') || returnType.startsWith('std::vector') || returnType === 'auto') defaultReturn = '{}';

      let cppCode = `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n// Function declaration with parameters and return type\n${returnType} ${functionName}(${params}) {\n    // ---------- GEMINI: START (implement only inside this block) ----------\n    // Gemini output goes inside this function only. Do NOT modify main()/I/O harness.\n    // Use parameters: ${params || 'none'}\n`;

      if (defaultReturn !== null) {
        cppCode += `    // If Gemini does not return a value, this default prevents compilation while you implement the function.\n    return ${defaultReturn};\n`;
      }

      cppCode += `}\n\nint main() {\n    ios_base::sync_with_stdio(false);\n    cin.tie(NULL);\n    \n    // TODO: Parse input as per the problem's Input Format\n    // Example for reading input:\n    // int n;\n    // cin >> n;\n    \n    // Call function with parsed input\n`;

      if (returnType === 'void') {
        cppCode += `    ${functionName}(${argList});\n`;
      } else {
        cppCode += `    ${returnType} result = ${functionName}(${argList});\n    cout << result << endl;\n`;
      }

      cppCode += `    \n    return 0;\n}`;

      return cppCode;
    }
    
    case 'c': {
      // For C, create strict template based on function spec
      const returnType = spec ? spec.returnType : 'int';
      const params = spec 
        ? (spec.args || []).map(a => `${a.type} ${a.name}`).join(', ')
        : '';
      const functionName = spec ? spec.name : 'solve';
      const defaultReturn = returnType === 'void' ? '' : '0';
      
      return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n// Function declaration with parameters and return type\n${returnType} ${functionName}(${params}) {\n    // TODO: Write your solution here\n    // Use parameters: ${params || 'none'}\n    ${defaultReturn ? `return ${defaultReturn};` : ''}\n}\n\nint main() {\n    // TODO: Parse input as per the problem's Input Format\n    // Example for reading input:\n    // int n;\n    // scanf(\"%d\", &n);\n    \n    // Call function with parsed input\n    ${returnType === 'void' 
          ? `${functionName}(${argList});` 
        : `${returnType} result = ${functionName}(${argList});\n    printf(\"%d\\\\n\", result);`}\n    \n    return 0;\n}`;
        return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n// Function declaration with parameters and return type\n${returnType} ${functionName}(${params}) {\n    // ---------- GEMINI: START (implement only inside this block) ----------\n    // Gemini output goes inside this function only. Do NOT modify main()/I/O harness.\n    // Use parameters: ${params || 'none'}\n    ${defaultReturn ? `return ${defaultReturn};` : ''}\n}\n\nint main() {\n    // TODO: Parse input as per the problem's Input Format\n    // Example for reading input:\n    // int n;\n    // scanf(\"%d\", &n);\n    \n    // Call function with parsed input\n    ${returnType === 'void' \n        ? `${functionName}(${argList});` \n        : `${returnType} result = ${functionName}(${argList});\n    printf(\"%d\\\\n\", result);`}\n    \n    return 0;\n}`;
    }
    
    case 'javascript': {
      // For JavaScript, use ES6 syntax with proper parameters
      const functionName = spec ? spec.name : 'solve';
      const params = spec 
        ? (spec.args || []).map(a => a.name).join(', ')
        : '';
      const defaultReturn = spec?.returnType === 'void' || !spec ? 'undefined' : 'null';
      
      return `// Function with parameters and return value\nfunction ${functionName}(${params}) {\n    // TODO: Write your solution here\n    // Use parameters: ${params || 'none'}\n    return ${defaultReturn};\n}\n\nfunction main() {\n    // Read input from stdin\n    const readline = require('readline');\n    const rl = readline.createInterface({\n        input: process.stdin,\n        output: process.stdout\n    });\n    \n    let input = '';\n    rl.on('line', (line) => {\n        input += line + '\\n';\n    });\n    \n    rl.on('close', () => {\n        // TODO: Parse input as per the problem's Input Format\n        // Example: const n = parseInt(input.trim());\n        \n        // Call function with parsed input\n        const result = ${functionName}(${argList || ''});\n        console.log(result);\n    });\n}\n\nmain();`;
    }
    
    case 'python':
      if (spec) {
        const params = (spec.args || []).map(a => a.name).join(', ');
        return `# Function with parameters and return value\ndef ${spec.name}(${params}):\n    \"\"\"\n    TODO: Write your solution here\n    Parameters: ${params}\n    Return: ${spec.returnType}\n    \"\"\"\n    # TODO: Implement solution\n    return None\n\n\ndef main():\n    # TODO: Parse input as per the problem's Input Format\n    # Example:\n    # n = int(input())\n    # arr = list(map(int, input().split()))\n    \n    # Call function with parsed input\n    result = ${spec.name}(${params || ''})\n    \n    # Output the result\n    if result is not None:\n        print(result)\n\n\nif __name__ == \"__main__\":\n    main()`;
      }
      
      return `# Function with parameters and return value\ndef solve():\n    \"\"\"\n    TODO: Write your solution here\n    Parse input and return the result\n    \"\"\"\n    # TODO: Implement solution\n    return None\n\n\ndef main():\n    # TODO: Parse input as per the problem's Input Format\n    # Example:\n    # n = int(input())\n    # arr = list(map(int, input().split()))\n    \n    # Call your function\n    result = solve()\n    \n    # Output the result\n    if result is not None:\n        print(result)\n\n\nif __name__ == \"__main__\":\n    main()`;
    
    case 'c': {
      // For C, create strict GEMINI-enabled template based on function spec
      const returnType = spec ? spec.returnType : 'int';
      const params = spec ? (spec.args || []).map(a => `${a.type} ${a.name}`).join(', ') : '';
      const functionName = spec ? spec.name : 'solve';
      const defaultReturn = returnType === 'void' ? '' : '0';

      return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n// ---------- DO NOT MODIFY THIS FUNCTION SIGNATURE ----------\n${returnType} ${functionName}(${params}) {\n    // ---------- GEMINI: START (implement only inside this block) ----------\n    // Gemini output goes inside this function only. Do NOT modify main()/I/O harness.\n    // Use parameters: ${params || 'none'}\n    ${defaultReturn ? `return ${defaultReturn};` : ''}\n}\n\nint main() {\n    // Static I/O harness (adjust to problem input format)\n    // Example for reading input:\n    // int n;\n    // scanf(\"%d\", &n);\n    \n    // Call function with parsed input\n    ${returnType === 'void' ? `${functionName}(${argList});` : `${returnType} result = ${functionName}(${argList});\n    printf(\"%d\\\\n\", result);`}\n\n    return 0;\n}`;
    }
      } else {
        javaCode += 'return;\n';
      }
      
      javaCode += `    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n        // TODO: Parse input as per the problem's Input Format\n        // Example:\n        // int n = sc.nextInt();\n        // String line = sc.nextLine();\n        \n        // Call function with parsed input\n        `;
      
      if (returnType === 'void') {
        javaCode += `${functionName}(${argList});\n`;
      } else {
        javaCode += `${returnType} result = ${functionName}(${argList});\n        System.out.println(result);\n`;
      }
      
      javaCode += `    }\n}`;
      
      return javaCode;
    }
    
    default:
      return '';
  }
};