export interface PyqSeedItem {
  subjectCode: string;
  unitNumber: number;
  marks: '2M' | '7M' | '10M';
  examSession: string;
  question: string;
  notes: string;
}

export const AKTU_SEM3_PYQ_SEEDS: PyqSeedItem[] = [
  // BCS-301: Data Structures
  {
    subjectCode: 'BCS-301',
    unitNumber: 1,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Explain row-major and column-major address calculation formulas for a 3D array with a numerical example.',
    notes: 'Derive Base + w * [((i - L1)*N2 + (j - L2))*N3 + (k - L3)].',
  },
  {
    subjectCode: 'BCS-301',
    unitNumber: 2,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Convert the infix expression A + (B * C - (D / E ^ F) * G) * H into postfix using a stack, showing stack contents at each step.',
    notes: 'Right-associative ^ has highest precedence; draw a 3-column trace table.',
  },
  {
    subjectCode: 'BCS-301',
    unitNumber: 3,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Write the step-by-step algorithm for Quick Sort and derive its best, average, and worst-case time complexity.',
    notes: 'Show recurrence T(n) = 2T(n/2) + O(n) vs T(n) = T(n-1) + O(n).',
  },
  {
    subjectCode: 'BCS-301',
    unitNumber: 4,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Construct an AVL tree by inserting keys: 50, 20, 60, 10, 8, 15, 32, 46, 11, 48. Clearly label LL, RR, LR, and RL rotations.',
    notes: 'Check balance factor = h(L) - h(R) after every insertion.',
  },
  {
    subjectCode: 'BCS-301',
    unitNumber: 5,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Trace Dijkstra’s shortest path algorithm on a weighted directed graph and prove why it fails with negative edge weights.',
    notes: 'Show distance table updates at each vertex extraction.',
  },

  // BCS-302: Computer Organization and Architecture
  {
    subjectCode: 'BCS-302',
    unitNumber: 1,
    marks: '2M',
    examSession: '2024-25',
    question:
      'Differentiate between System Bus, Address Bus, Data Bus, and Control Bus with bus arbitration methods.',
    notes: 'Mention Daisy Chaining, Polling, and Independent Request.',
  },
  {
    subjectCode: 'BCS-302',
    unitNumber: 2,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Explain Booth’s Multiplication Algorithm with a neat flowchart and multiply (-7) × (+3) using 4-bit 2’s complement representation.',
    notes: 'Use 5-bit registers (A, Q, Q-1, M) to avoid overflow.',
  },
  {
    subjectCode: 'BCS-302',
    unitNumber: 3,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Compare Hardwired Control Unit and Microprogrammed Control Unit. Explain horizontal vs vertical microprogramming.',
    notes: 'Include block diagrams for both control organizations.',
  },
  {
    subjectCode: 'BCS-302',
    unitNumber: 4,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Explain Cache Mapping techniques (Direct, Associative, and Set-Associative) and calculate tag, index, and offset bits for a 32-bit address.',
    notes: 'Write formula: Address = Tag + Line/Set Index + Block Offset.',
  },

  // BCS-303: Discrete Structures & Theory of Logic
  {
    subjectCode: 'BCS-303',
    unitNumber: 1,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Define Poset and Hasse Diagram. Draw the Hasse diagram for (D36, |) and find maximal, minimal, greatest, and least elements.',
    notes: 'Divisors of 36: {1, 2, 3, 4, 6, 9, 12, 18, 36}.',
  },
  {
    subjectCode: 'BCS-303',
    unitNumber: 3,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Prove that the set of all fourth roots of unity {1, -1, i, -i} forms an abelian group under multiplication.',
    notes: 'Verify Closure, Associativity, Identity (1), Inverse, and Commutativity.',
  },
  {
    subjectCode: 'BCS-303',
    unitNumber: 4,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Obtain the Principal Disjunctive Normal Form (PDNF) and Principal Conjunctive Normal Form (PCNF) of (P → Q) ∧ (Q ↔ R).',
    notes: 'Use truth table or algebraic equivalence laws.',
  },

  // BAS-303: Engineering Mathematics-IV
  {
    subjectCode: 'BAS-303',
    unitNumber: 1,
    marks: '7M',
    examSession: '2023-24',
    question:
      'Solve the partial differential equation (y^2 + z^2)p - xyq + xz = 0 using Lagrange’s method.',
    notes: 'Form auxiliary equations dx/(y^2+z^2) = dy/(-xy) = dz/(-xz).',
  },
  {
    subjectCode: 'BAS-303',
    unitNumber: 3,
    marks: '7M',
    examSession: '2024-25',
    question:
      'Find the Karl Pearson’s coefficient of correlation and both lines of regression from a bivariate frequency distribution.',
    notes: 'Write b_yx = r * (σ_y / σ_x) and b_xy = r * (σ_x / σ_y).',
  },
];