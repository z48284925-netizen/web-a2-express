export function calculate({ a, b, op }) {
  const numA = Number(a);
  const numB = Number(b);

  if (a === undefined || b === undefined || a === '' || b === '' || Number.isNaN(numA) || Number.isNaN(numB)) {
    const err = new Error('Both numbers a and b are required');
    err.status = 400;
    throw err;
  }

  switch (op) {
    case 'add':
      return numA + numB;
    case 'sub':
      return numA - numB;
    case 'mul':
      return numA * numB;
    case 'div':
      if (numB === 0) {
        const err = new Error('Division by zero');
        err.status = 400;
        throw err;
      }
      return numA / numB;
    default: {
      const err = new Error('Invalid operation');
      err.status = 400;
      throw err;
    }
  }
}