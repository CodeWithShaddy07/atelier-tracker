export interface SubjectData {
  code: string;
  name: string;
  semester: number;
  isBacklog?: boolean;
  credits: number;
  accentColor: string;
  units: UnitData[];
}

export interface UnitData {
  unitNumber: number;
  title: string;
  youtubeUrl: string;
  durationMinutes: number;
  topics: string[];
}

export interface SubjectData {
  code: string;
  name: string;
  semester: number;
  credits: number;
  accentColor: string;
  units: UnitData[];
}

export const bas303: SubjectData = {
  code: 'BAS-303',
  name: 'Engineering Mathematics-IV',
  semester: 3,
  credits: 4,
  accentColor: '#3B82F6', // Cobalt Blue
  units: [
    {
      unitNumber: 1,
      title: 'Partial Differential Equations',
      youtubeUrl: 'http://www.youtube.com/watch?v=BiZntx-Z_NU',
      durationMinutes: 292,
      topics: [
        'Origin & Formation of PDE',
        "Lagrange's Linear Equations",
        "Charpit's Non-Linear Method",
        'Higher-Order Linear PDE (Constant Coefficients)',
        'Equations Reducible to Constant Coefficients',
      ],
    },
    {
      unitNumber: 2,
      title: 'Applications of PDE & Fourier Transform',
      youtubeUrl: 'http://www.youtube.com/watch?v=U0Vxqieu1_0',
      durationMinutes: 196,
      topics: [
        'Classification of 2nd-Order PDE',
        'Method of Separation of Variables',
        '1D Wave & 1D Heat Equations',
        '2D Heat (Laplace) Equation',
        'Complex, Sine & Cosine Fourier Transforms',
      ],
    },
    {
      unitNumber: 3,
      title: 'Statistical Techniques-I',
      youtubeUrl: 'http://www.youtube.com/watch?v=NrFlu6eOdH0',
      durationMinutes: 231,
      topics: [
        'Moments, Skewness & Kurtosis',
        'Curve Fitting (Method of Least Squares)',
        'Linear, Parabolic & Exponential Curves',
        'Correlation & Rank Correlation',
        'Regression Lines (y on x, x on y)',
      ],
    },
    {
      unitNumber: 4,
      title: 'Statistical Techniques-II',
      youtubeUrl: 'http://www.youtube.com/watch?v=vGU9AfQVDlI',
      durationMinutes: 185,
      topics: [
        'Discrete & Continuous Random Variables',
        'PMF, PDF, Expectation & Variance',
        'Binomial Distribution',
        'Poisson Distribution',
        'Normal Distribution & Standard Normal Curve',
      ],
    },
    {
      unitNumber: 5,
      title: 'Statistical Techniques-III & SQC',
      youtubeUrl: 'http://www.youtube.com/watch?v=j0fczx8LAcE',
      durationMinutes: 231,
      topics: [
        'Sampling Theory & Hypothesis Testing',
        't-test, Z-test & Chi-Square Test',
        'Statistical Quality Control (SQC)',
        'Control Charts for Variables (X-bar & R)',
        'Control Charts for Attributes (p, np & c)',
      ],
    },
  ],
};

export const bcs301: SubjectData = {
  code: 'BCS-301',
  name: 'Data Structures',
  semester: 3,
  credits: 4,
  accentColor: '#10B981', // Emerald Green
  units: [
    {
      unitNumber: 1,
      title: 'Introduction, Arrays & Linked Lists',
      youtubeUrl: 'https://youtu.be/bz1d1bjRSzc?si=w08t2cs-GydGA2wy',
      durationMinutes: 0,
      topics: [
        'Time & Space Complexity (Asymptotic Notations)',
        'Single & Multi-Dimensional Arrays',
        'Sparse Matrices & Representations',
        'Singly, Doubly & Circular Linked Lists',
        'Polynomial Representation & Operations',
      ],
    },
    {
      unitNumber: 2,
      title: 'Stacks & Queues',
      youtubeUrl: 'https://youtu.be/xfNYpP9ni9M?si=2OAxMp7uvjjrQNAk',
      durationMinutes: 0,
      topics: [
        'Stack Operations (Array & Linked Implementation)',
        'Infix, Postfix & Prefix Expression Evaluation',
        'Recursion & Tower of Hanoi',
        'Linear & Circular Queues',
        'Priority Queues & Deque',
      ],
    },
    {
      unitNumber: 3,
      title: 'Searching & Sorting',
      youtubeUrl: 'https://youtu.be/9NZMAkl9PGk?si=678gkh8BOQInuVTR',
      durationMinutes: 0,
      topics: [
        'Sequential & Binary Search',
        'Hashing, Hash Functions & Collision Resolution',
        'Bubble, Insertion & Selection Sort',
        'Quick Sort & Merge Sort',
        'Heap Sort & Radix Sort',
      ],
    },
    {
      unitNumber: 4,
      title: 'Graphs',
      youtubeUrl: 'https://youtu.be/2JLWQ-y-8bQ?si=nwBybzdBk8IS1hxT',
      durationMinutes: 0,
      topics: [
        'Graph Terminology & Representations (Matrix & List)',
        'BFS & DFS Graph Traversals',
        'Connected Components & Spanning Trees',
        "Minimum Spanning Tree (Prim's & Kruskal's)",
        "Shortest Path Algorithms (Dijkstra's & Floyd-Warshall)",
      ],
    },
    {
      unitNumber: 5,
      title: 'Trees',
      youtubeUrl: 'https://youtu.be/ZYKhSzbyfVY?si=dQRB0Mwzp1aDggPc',
      durationMinutes: 0,
      topics: [
        'Binary Trees & Traversals (Inorder, Preorder, Postorder)',
        'Binary Search Trees (BST)',
        'AVL Trees & Rotations',
        'B-Trees & B+ Trees',
        'Threaded Binary Trees & Huffman Coding',
      ],
    },
  ],
};

export const bcs302: SubjectData = {
  code: 'BCS-302',
  name: 'Computer Organization & Architecture',
  semester: 3,
  credits: 4,
  accentColor: '#F59E0B', // Amber
  units: [
    {
      unitNumber: 1,
      title: 'Introduction & Bus Architecture',
      youtubeUrl: 'https://youtu.be/_ygqYgD7JYY?si=5wNWKiN2dMRaFS8r',
      durationMinutes: 0,
      topics: [
        'Functional Units of a Digital System',
        'Bus Architecture & Bus Arbitration',
        'Register Transfer & Micro-Operations',
        'Processor Organization (Stack, General Register)',
        'Addressing Modes & Instruction Formats',
      ],
    },
    {
      unitNumber: 2,
      title: 'Arithmetic & Logic Unit (ALU)',
      youtubeUrl: 'https://youtu.be/E0YlrfbK8HY?si=VvUyS4SQjKYLsKW8',
      durationMinutes: 0,
      topics: [
        'Signed Operand Representation & Addition/Subtraction',
        "Booth's Multiplication Algorithm",
        'Array Multiplier & Division Algorithms',
        'IEEE 754 Floating-Point Representation',
        'Floating-Point Arithmetic Operations',
      ],
    },
    {
      unitNumber: 3,
      title: 'Control Unit',
      youtubeUrl: 'https://youtu.be/YDmarJd6Mow?si=oPITnb45Z-cbVoI8',
      durationMinutes: 0,
      topics: [
        'Instruction Types & Instruction Cycle',
        'Hardwired Control Unit Design',
        'Micro-Programmed Control Unit',
        'Microinstruction Sequencing & Execution',
        'Concept of Pipelining',
      ],
    },
    {
      unitNumber: 4,
      title: 'Memory Organization',
      youtubeUrl: 'https://youtu.be/fRL-pnsXWgQ?si=cbFlxldYRZWPd3rU',
      durationMinutes: 0,
      topics: [
        'Memory Hierarchy & Performance Parameters',
        'Semiconductor RAM & ROM Memories',
        'Cache Memory & Mapping Techniques',
        'Cache Replacement Algorithms',
        'Virtual Memory, Paging & Segmentation',
      ],
    },
    {
      unitNumber: 5,
      title: 'Input / Output Organization',
      youtubeUrl: 'https://youtu.be/fcSZzjPZ8As?si=lPcJX5MCbUfsAns9',
      durationMinutes: 0,
      topics: [
        'Peripheral Devices & I/O Interfaces',
        'Programmed I/O & Interrupt-Driven I/O',
        'Direct Memory Access (DMA)',
        'Serial & Parallel Communication',
        'Standard I/O Interfaces (PCI, SCSI, USB)',
      ],
    },
  ],
};

export const bcs303: SubjectData = {
  code: 'BCS-303',
  name: 'Discrete Structures & Theory of Logic',
  semester: 3,
  credits: 3,
  accentColor: '#8B5CF6', // Violet
  units: [
    {
      unitNumber: 1,
      title: 'Set Theory, Relations & Functions',
      youtubeUrl: 'https://www.youtube.com/live/bwQTVGmN_0Q?si=hpXR8FDMn2CYJsNS',
      durationMinutes: 0,
      topics: [
        'Operations on Sets & Multisets',
        'Types of Relations & Equivalence Relations',
        'Partial Order Relations, Posets & Hasse Diagrams',
        'Functions (Injective, Surjective, Bijective & Composition)',
        'Mathematical Induction & Pigeonhole Principle',
      ],
    },
    {
      unitNumber: 2,
      title: 'Algebraic Structures',
      youtubeUrl: 'https://www.youtube.com/live/6o7nMheDYa4?si=rrxPjCcwV9LXmShz',
      durationMinutes: 0,
      topics: [
        'Groups, Subgroups & Cyclic Groups',
        "Cosets & Lagrange's Theorem",
        'Normal Subgroups & Quotient Groups',
        'Group Homomorphism & Isomorphism',
        'Rings, Integral Domains & Fields',
      ],
    },
    {
      unitNumber: 3,
      title: 'Lattices & Boolean Algebra',
      youtubeUrl: 'https://youtu.be/0tVJnrVTxks?si=8CTIjDMYRAiMR6tK',
      durationMinutes: 0,
      topics: [
        'Lattices & Properties of Lattices',
        'Bounded, Complemented & Distributive Lattices',
        'Boolean Algebra & Boolean Functions',
        'SOP & POS Canonical Forms',
        'Karnaugh Maps (K-Map) Simplification',
      ],
    },
    {
      unitNumber: 4,
      title: 'Propositional & Predicate Logic',
      youtubeUrl: 'https://youtu.be/ch0p4VsCGCY?si=jrPNbB2VMwTqRoku',
      durationMinutes: 0,
      topics: [
        'Propositions, Logical Connectives & Truth Tables',
        'Tautologies, Contradictions & Logical Equivalence',
        'Rules of Inference & Validity of Arguments',
        'Predicate Logic & Quantifiers',
        'Nested Quantifiers & Proof Techniques',
      ],
    },
    {
      unitNumber: 5,
      title: 'Trees, Graphs & Combinatorics',
      youtubeUrl: 'https://youtu.be/KvIog1kcHBU?si=THGr1B3QOe_vLZlf',
      durationMinutes: 0,
      topics: [
        'Graph Definitions, Isomorphism & Connectivity',
        'Euler & Hamiltonian Paths and Circuits',
        'Planar Graphs & Graph Coloring',
        'Trees, Rooted Trees & Spanning Trees',
        'Recurrence Relations & Generating Functions',
      ],
    },
  ],
};

export const semester3Subjects: SubjectData[] = [
  bas303,
  bcs301,
  bcs302,
  bcs303,
];
export const backlogSubjects: SubjectData[] = [
  {
    code: 'BAS-103',
    name: 'Engineering Mathematics-I',
    semester: 1,
    isBacklog: true,
    credits: 4,
    accentColor: '#EF4444', // Crimson Red
    units: [
      {
        unitNumber: 1,
        title: 'Matrices',
        youtubeUrl: '',
        durationMinutes: 0,
        topics: [
          'Rank of a Matrix (Echelon & Normal Form)',
          'Inverse of a Matrix by Elementary Transformations',
          'Consistency of Linear System of Equations',
          'Eigenvalues & Eigenvectors',
          'Cayley-Hamilton Theorem & Diagonalization',
        ],
      },
      {
        unitNumber: 2,
        title: 'Differential Calculus-I',
        youtubeUrl: '',
        durationMinutes: 0,
        topics: [
          'Successive Differentiation & Leibnitz Theorem',
          'Partial Differentiation',
          "Euler's Theorem on Homogeneous Functions",
          'Total Derivative & Composite Functions',
          'Change of Variables',
        ],
      },
      {
        unitNumber: 3,
        title: 'Differential Calculus-II',
        youtubeUrl: '',
        durationMinutes: 0,
        topics: [
          "Taylor's & Maclaurin's Series (One & Two Variables)",
          'Maxima & Minima of Functions of Two Variables',
          "Lagrange's Method of Undetermined Multipliers",
          'Jacobians & Functional Dependence',
          'Approximation of Errors',
        ],
      },
      {
        unitNumber: 4,
        title: 'Multiple Integration',
        youtubeUrl: '',
        durationMinutes: 0,
        topics: [
          'Double Integrals & Change of Order of Integration',
          'Change of Variables in Double Integrals',
          'Triple Integrals & Applications to Area & Volume',
          'Beta & Gamma Functions',
          "Dirichlet's Integral & Liouville's Extension",
        ],
      },
      {
        unitNumber: 5,
        title: 'Vector Calculus',
        youtubeUrl: '',
        durationMinutes: 0,
        topics: [
          'Vector Differentiation, Gradient, Divergence & Curl',
          'Directional Derivative & Solenoidal/Irrotational Fields',
          'Line, Surface & Volume Integrals',
          "Green's Theorem in a Plane",
          "Stokes' Theorem & Gauss's Divergence Theorem",
        ],
      },
    ],
  },
  {
    code: 'BAS-203',
    name: 'Engineering Mathematics-II',
    semester: 2,
    isBacklog: true,
    credits: 4,
    accentColor: '#EF4444', 
    units: [
      {
        unitNumber: 1,
        title: 'Matrices & Linear Algebra',
        youtubeUrl: 'https://youtu.be/_G9deLSUhts?si=dbGdhX4iyJRoDUTq',
        durationMinutes: 0,
        topics: [
          'Linear ODE of nth Order with Constant Coefficients',
          'Complementary Function & Particular Integral',
          'Simultaneous Linear Differential Equations',
          'Method of Variation of Parameters',
          'Cauchy-Euler Homogeneous Linear Equations',
        ],
      },
      {
        unitNumber: 2,
        title: 'Differential calculus-1',
        youtubeUrl: 'https://youtu.be/7CHLGmnPEzg?si=1jSh7q6E972ghYCz',
        durationMinutes: 0,
        topics: [
          'Laplace Transform of Elementary Functions & Properties',
          'First & Second Shifting Theorems',
          'Laplace Transform of Derivatives & Integrals',
          'Unit Step Function, Dirac Delta & Periodic Functions',
          'Inverse Laplace, Convolution Theorem & Solving ODEs',
        ],
      },
      {
        unitNumber: 3,
        title: 'Differential calculus-2',
        youtubeUrl: 'https://youtu.be/v6ImBEiL7zE?si=RJhxBkZFXhOIiDky',
        durationMinutes: 0,
        topics: [
          'Convergence of Sequence & Infinite Series',
          "Comparison, D'Alembert's Ratio & Raabe's Tests",
          "Cauchy's Root Test & Alternating Series (Leibnitz Test)",
          'Fourier Series & Dirichlet Conditions',
          'Half-Range Sine & Cosine Series',
        ],
      },
      {
        unitNumber: 4,
        title: 'Multiple Integration & Complex Variable',
        youtubeUrl: 'https://youtu.be/3v8bU85ojSE?si=xXLmhlFZxXn92Tx-',
        durationMinutes: 0,
        topics: [
          'Analytic Functions & Cauchy-Riemann Equations',
          'Harmonic Functions & Conjugate Harmonic Functions',
          'Milne-Thomson Method',
          'Conformal Mapping & Standard Transformations',
          'Bilinear (Möbius) Transformations',
        ],
      },
      {
        unitNumber: 5,
        title: 'Vector Calculus',
        youtubeUrl: 'https://www.youtube.com/live/jGJ8J4Hs8AA?si=gv6uH1W23iWMs594',
        durationMinutes: 0,
        topics: [
          "Complex Line Integral & Cauchy's Integral Theorem",
          "Cauchy's Integral Formula & Higher Derivatives",
          "Taylor's & Laurent's Series Expansions",
          'Zeros, Singularities & Residues',
          "Cauchy's Residue Theorem & Real Definite Integrals",
        ],
      },
    ],
  },
];