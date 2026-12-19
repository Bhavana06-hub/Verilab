# VeriLab

**VeriLab** is an interactive software workbench designed to bridge the gap between theoretical study and practical understanding in formal methods and system verification. It provides an integrated environment for exploring, executing, and visualizing fundamental algorithms across propositional logic, Boolean function manipulation, automata theory, temporal logic, and hardware verification.

Unlike conventional tools that only output final results, VeriLab emphasizes **algorithmic transparency**—exposing intermediate representations, execution steps, state transitions, witnesses, and counterexamples—to serve as an extensible educational and research environment.

---

## Core Modules & Features

### 1. Propositional Logic & SAT Solving
* **Logical Transformations:** Normal-form conversions (NNF, CNF, DNF) and Tseitin transformation.
* **SAT Solvers:** Step-by-step execution of **DPLL** and **Conflict-Driven Clause Learning (CDCL)**.
* **Solver Transparency:** Visualizes Boolean Constraint Propagation (BCP), conflict analysis, implication graphs, clause learning, and non-chronological backtracking.

### 2. Boolean Function Manipulation
* **Decision Diagrams:** Construction of Binary Decision Diagrams (**BDD**) and Reduced Ordered Binary Decision Diagrams (**ROBDD**).
* **Core Operations:** Shannon expansion, variable ordering, and reduction techniques.

### 3. Automata Theory
* **Constructions & Transformations:** Finite Automata, Generalized Nondeterministic Büchi Automata (**GNBA**), and standard Büchi Automata (**BA**) conversions.

### 4. Temporal Logic & Model Checking
* **CTL Model Checking:** Fixed-point computations and state-labeling workflows.
* **LTL Model Checking:** Automata-based verification, product-system construction, and accepting-cycle detection.
* **Witnesses & Counterexamples:** Clear trace visualizations for satisfied and violated properties.

### 5. Hardware Verification & Security
* **Verification Techniques:** Bounded Model Checking (BMC), symbolic verification, and equivalence checking.
* **Hardware Security:** Logic-locking techniques for hardware security analysis.

---

## Getting Started

This project uses [Vite](https://vitejs.dev/) for development and bundling.

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* `npm` (included with Node.js)

### Installation

1. **Clone the repository:**
   git clone https://github.com/Bhavana06-hub/Verilab.git
   cd Verilab

2. **Install dependencies:**
   npm install

3. **Start the development server:**
   npm run dev

4. **Build for production:**
   npm run build

---

## Project Structure

Verilab/
├── index.html          # Application entry point
├── package.json        # Project dependencies and scripts
├── package-lock.json   # Locked dependency versions
├── vite.config.js      # Vite build configuration
├── .gitignore          # Git ignore rules
└── README.md           # Project documentation

---

## Roadmap

- [ ] Propositional logic transformations (NNF, CNF, DNF, Tseitin)
- [ ] Interactive DPLL & CDCL SAT solver visualizer
- [ ] BDD / ROBDD construction with variable-ordering controls
- [ ] Finite Automata, GNBA, and Büchi Automata transformations
- [ ] CTL & LTL model-checking workflows
- [ ] Hardware verification (BMC, symbolic verification, equivalence checking) & logic locking

---

## Contributing

Contributions are welcome! To contribute:
1. Fork the repository
2. Create a feature branch (git checkout -b feature/your-feature)
3. Commit your changes (git commit -m "Add your feature")
4. Push to the branch (git push origin feature/your-feature)
5. Open a Pull Request

---

## License

This project is currently unlicensed. Add a `LICENSE` file (e.g., MIT or Apache 2.0) to specify usage terms.
