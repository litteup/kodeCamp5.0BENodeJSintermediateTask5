/**
 * Node.js Command Line Calculator converted to typescript
 * KodeCamp 5.0 Backend Intermediate Track - Task 4
 */

import readline from 'readline';

// Interface for calculator operations
interface CalculatorOperation {
  name: string;
  operator: string | null;
  fn: (a: number, b?: number) => number;
}

// Enum for operation choices
enum OperationChoice {
  ADD = 1,
  SUBTRACT = 2,
  MULTIPLY = 3,
  DIVIDE = 4,
  POWER = 5,
  SQUARE_ROOT = 6,
  VIEW_HISTORY = 7,
  EXIT = 8,
}

// Interface for calculation history
interface CalculationHistory {
  id: number;
  entry: string;
}

// Initialize readline interface
const rl: readline.Interface = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Operation mappings
const operations: { [key: number]: CalculatorOperation } = {
  [OperationChoice.ADD]: {
    name: 'Add',
    operator: '+',
    fn: (a: number, b: number = 0): number => a + b, // Default value for type compatibility
  },
  [OperationChoice.SUBTRACT]: {
    name: 'Subtract',
    operator: '-',
    fn: (a: number, b: number = 0): number => a - b,
  },
  [OperationChoice.MULTIPLY]: {
    name: 'Multiply',
    operator: '*',
    fn: (a: number, b: number = 0): number => a * b,
  },
  [OperationChoice.DIVIDE]: {
    name: 'Divide',
    operator: '/',
    fn: (a: number, b: number = 1): number => {
      if (b === 0) throw new Error('Division by zero is not allowed');
      return a / b;
    },
  },
  [OperationChoice.POWER]: {
    name: 'Power',
    operator: '^',
    fn: (a: number, b: number = 0): number => Math.pow(a, b),
  },
  [OperationChoice.SQUARE_ROOT]: {
    name: 'Square Root',
    operator: '√',
    fn: (a: number): number => {
      if (a < 0)
        throw new Error('Square root of negative number is not allowed');
      return Math.sqrt(a);
    },
  },
  [OperationChoice.VIEW_HISTORY]: {
    name: 'View History',
    operator: null,
    fn: (): number => 0, // No-op for history
  },
  [OperationChoice.EXIT]: {
    name: 'Exit',
    operator: null,
    fn: (): number => 0, // No-op for exit
  },
};

// History storage
const history: CalculationHistory[] = [];
let lastResult: number | null = null;

/**
 * Displays welcome message and available operations
 */
function displayMenu(): void {
  console.log('\nWelcome to Node.js Calculator!');
  console.log('Available operations:');
  Object.keys(operations).forEach((key) => {
    console.log(`${key}. ${operations[parseInt(key)].name}`);
  });
}

/**
 * Adds a calculation to history
 * @param num1 First number
 * @param operator Operator
 * @param num2 Second number (optional for unary operations)
 * @param result Result or error message
 */
function addToHistory(
  num1: number,
  operator: string,
  num2: number | undefined,
  result: number | string
): void {
  const entry: string =
    num2 !== undefined
      ? `${num1} ${operator} ${num2} = ${result}`
      : `${operator}${num1} = ${result}`;
  history.push({ id: history.length + 1, entry });
}

/**
 * Displays calculation history
 */
function showHistory(): void {
  if (history.length === 0) {
    console.log('No calculations in history.');
  } else {
    console.log('\nCalculation History:');
    history.forEach((entry) => console.log(`${entry.id}. ${entry.entry}`));
  }
}

/**
 * Validates if input is a number or 'ans'
 * @param input User input
 * @returns Parsed number or throws error
 */
function validateNumber(input: string): number {
  if (input.toLowerCase() === 'ans' && lastResult !== null) {
    return lastResult;
  }
  const num: number = parseFloat(input);
  if (isNaN(num)) {
    throw new Error('Invalid number');
  }
  return num;
}

/**
 * Performs the calculation based on operation choice
 * @param choice Operation choice
 * @param num1 First number
 * @param num2 Second number (optional)
 * @returns Result or null for non-calculation operations
 */
function calculate(choice: number, num1: number, num2?: number): number | null {
  try {
    const op: CalculatorOperation = operations[choice];
    if (!op) throw new Error('Invalid operation');

    if (choice === OperationChoice.VIEW_HISTORY) {
      showHistory();
      return null;
    }
    if (choice === OperationChoice.EXIT) {
      console.log('Thank you for using the calculator. Exiting...');
      rl.close();
      return null;
    }

    const result: number =
      choice === OperationChoice.SQUARE_ROOT ? op.fn(num1) : op.fn(num1, num2!);
    lastResult = result;
    return result;
  } catch (error: unknown) {
    console.log(`Error: ${(error as Error).message}`);
    return null;
  }
}

/**
 * Prompts user for input and processes calculation
 */
async function promptUser(): Promise<void> {
  try {
    displayMenu();
    const choiceStr: string = await new Promise((resolve) => {
      rl.question('Enter choice (1-8): ', resolve);
    });
    const choice: number = parseInt(choiceStr);

    if (isNaN(choice) || !operations[choice]) {
      console.log('Invalid choice. Please enter a number between 1 and 8.');
      await promptUser();
      return;
    }

    if (choice === OperationChoice.EXIT) {
      console.log('Thank you for using the calculator. Exiting...');
      rl.close();
      return;
    }

    if (choice === OperationChoice.VIEW_HISTORY) {
      showHistory();
      const answer: string = await new Promise((resolve) => {
        rl.question('Continue? (yes/no): ', resolve);
      });
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        await promptUser();
      } else {
        console.log('Thank you for using the calculator. Exiting...');
        rl.close();
      }
      return;
    }

    const isUnary: boolean = choice === OperationChoice.SQUARE_ROOT;
    const num1Str: string = await new Promise((resolve) => {
      rl.question(
        `Enter first number${
          lastResult !== null ? ' (or "ans" for previous result)' : ''
        }: `,
        resolve
      );
    });
    const num1: number = validateNumber(num1Str);

    if (isUnary) {
      const result: number | null = calculate(choice, num1);
      if (result !== null) {
        console.log(
          `Result: ${operations[choice].operator}${num1} = ${result}`
        );
        addToHistory(num1, operations[choice].operator!, undefined, result);
      }
      const answer: string = await new Promise((resolve) => {
        rl.question('Calculate again? (yes/no): ', resolve);
      });
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        await promptUser();
      } else {
        console.log('Thank you for using the calculator. Exiting...');
        rl.close();
      }
      return;
    }

    const num2Str: string = await new Promise((resolve) => {
      rl.question(
        `Enter second number${
          lastResult !== null ? ' (or "ans" for previous result)' : ''
        }: `,
        resolve
      );
    });
    const num2: number = validateNumber(num2Str);

    const result: number | null = calculate(choice, num1, num2);
    if (result !== null) {
      console.log(
        `Result: ${num1} ${operations[choice].operator} ${num2} = ${result}`
      );
      addToHistory(num1, operations[choice].operator!, num2, result);
    }

    const answer: string = await new Promise((resolve) => {
      rl.question('Calculate again? (yes/no): ', resolve);
    });
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      await promptUser();
    } else {
      console.log('Thank you for using the calculator. Exiting...');
      rl.close();
    }
  } catch (error: unknown) {
    console.log(
      `Unexpected error: ${(error as Error).message}. Please try again.`
    );
    await promptUser();
  }
}

// Start the calculator
promptUser().catch((error: unknown) => {
  console.error(`Fatal error: ${(error as Error).message}`);
  rl.close();
});

/**Enjoy */
