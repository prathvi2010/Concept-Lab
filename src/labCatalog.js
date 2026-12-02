import { class12Labs } from './class12Labs';

function grade11(id, name, subject, chapter, source, description, topics = '') {
  const chapterNumber = Number(source.match(/(\d{2})\.pdf$/)?.[1]);
  return { id: 'class-11-' + id, name, subject, chapter, chapterNumber, source, description, topics, grades: [11], icon: subject.slice(0, 2), model: true };
}
const class11SubjectOrder = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Technology'];

export function orderClass11Labs(items) {
  return [...items].sort((a, b) =>
    class11SubjectOrder.indexOf(a.subject) - class11SubjectOrder.indexOf(b.subject)
    || class11ChapterOrder(a) - class11ChapterOrder(b));
}

function class11ChapterOrder(lab) {
  const chapterCode = lab.source?.match(/(\d{3})\.pdf$/);
  return lab.class11Order ?? (chapterCode ? Number(chapterCode[1]) : Number.MAX_SAFE_INTEGER);
}

export const labs = [
  ...class12Labs,
  grade11('complex-numbers-on-the-argand-plane', 'Complex Numbers on the Argand Plane', 'Mathematics', 'Complex Numbers and Quadratic Equations', 'https://ncert.nic.in/textbook/pdf/kemh104.pdf', 'Move complex points, reflect them, and see multiplication by i as a quarter turn.', 'argand complex number imaginary real conjugate modulus rotation'),
  grade11('head-to-tail-vector-addition', 'Head-to-Tail Vector Addition', 'Physics', 'Motion in a Plane', 'https://ncert.nic.in/textbook/pdf/keph103.pdf', 'Build a two-leg route and compare its total distance with its resultant displacement.', 'vectors addition resultant displacement parallelogram angle head to tail components'),
  grade11('lewis-structures-and-resonance', 'Lewis Structures and Resonance', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Explore carbonate contributors, check formal charges, and animate the resonance hybrid.', 'Lewis structure resonance carbonate octet formal charge valence electrons'),
  grade11('ionic-bonding-and-lattice', 'Ionic Bonding and the NaCl Lattice', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Assemble an ionic lattice and compare how many neighbors surround surface and interior ions.', 'ionic bond lattice enthalpy sodium chloride NaCl coordination electrostatic crystal'),
  grade11('bond-and-molecular-polarity', 'Bond Polarity and Molecular Dipole', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Add bond dipoles as vectors and compare when they reinforce or cancel.', 'bond polarity dipole moment molecular polarity vector carbon dioxide water electronegativity'),
  grade11('molecular-shapes-and-lone-pairs', 'VSEPR Theory: Molecular Shapes and Lone Pairs', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Trace bond angles in seven molecules and compare electron-domain arrangements.', 'vsepr molecular geometry tetrahedral trigonal pyramidal bent methane ammonia water'),
  grade11('valence-bond-theory', 'Valence Bond Theory: Formation of H₂', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Bring two hydrogen atoms together and locate the minimum on a live energy curve.', 'valence bond theory hydrogen equilibrium internuclear distance potential energy dissociation'),
  grade11('orbital-overlap', 'Orbital Overlap: Sigma and Pi', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Rotate orbitals, reverse a phase, and compare head-on, side-on and cancelling overlap.', 'overlap orbital s p sigma pi head on side on phase cancellation symmetry'),
  grade11('orbital-hybridization', 'Hybridization: sp through sp³d²', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Combine s, p and d orbitals and compare the angles of five geometries.', 'hybridization hybridisation sp sp2 sp3 sp3d sp3d2 PCl5 SF6 atomic orbital d sigma pi geometry'),
  grade11('molecular-orbital-theory', 'Molecular Orbital Theory: Bond Order and Magnetism', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Animate valence electron filling and compare bond orders and magnetism for molecules and oxygen ions.', 'molecular orbital theory MOT LCAO bonding antibonding oxygen nitrogen electron bond order paramagnetic'),
  grade11('hydrogen-bonding', 'Hydrogen Bonding: Donors and Acceptors', 'Chemistry', 'Chemical Bonding and Molecular Structure', 'https://ncert.nic.in/textbook/pdf/kech104.pdf', 'Animate water molecules into alignment and compare hydrogen bonding between and within molecules.', 'hydrogen bond donor acceptor intermolecular intramolecular water nitrophenol orientation distance'),
  grade11('first-law-piston', 'First Law of Thermodynamics: The Gas Piston', 'Chemistry', 'Thermodynamics', 'https://ncert.nic.in/textbook/pdf/kech105.pdf', 'Heat or cool an animated gas piston and compare heat, work and internal energy at fixed volume and pressure.', 'thermodynamics first law heat pressure volume work internal energy enthalpy piston'),
  grade11('calorimetry-heat-capacity', 'Calorimetry: Heat Capacity and Mixing', 'Chemistry', 'Thermodynamics', 'https://ncert.nic.in/textbook/pdf/kech105.pdf', 'Mix water in an insulated cup, change the sample masses and measure how much heat moves.', 'calorimetry heat capacity specific heat mixing thermal equilibrium insulated cup'),
  grade11('hess-law-reaction-paths', 'Hess’s Law: Reaction Paths and Enthalpy', 'Chemistry', 'Thermodynamics', 'https://ncert.nic.in/textbook/pdf/kech105.pdf', 'Compare two thermochemical paths and see what happens when the equations are reversed or scaled.', 'Hess law thermochemistry reaction enthalpy state function carbon monoxide combustion'),
  grade11('entropy-gas-expansion', 'Entropy: Gas Expansion and Probability', 'Chemistry', 'Thermodynamics', 'https://ncert.nic.in/textbook/pdf/kech105.pdf', 'Open a gas chamber, compare accessible volumes and sample where particles are found.', 'entropy spontaneity gas expansion probability second law microstates volume'),
  grade11('gibbs-energy-equilibrium', 'Gibbs Energy: Spontaneity and Equilibrium', 'Chemistry', 'Thermodynamics', 'https://ncert.nic.in/textbook/pdf/kech105.pdf', 'Sweep temperature to see when the favored direction reverses, then compare standard Gibbs energy with the value at equilibrium.', 'Gibbs free energy spontaneity equilibrium constant reaction quotient enthalpy entropy temperature'),
  grade11('periodic-table-blocks', 's, p, d and f Blocks', 'Chemistry', 'Classification of Elements and Periodicity in Properties', 'https://ncert.nic.in/textbook/pdf/kech103.pdf', 'Explore the animated periodic table and build electron configurations for examples from all four blocks.', 'periodic table electronic configuration subshell orbitals s block p block d block f block transition lanthanoids actinoids helium'),
  grade11('periodic-trends-in-atomic-radius', 'Periodic Trends in Atomic Radius', 'Chemistry', 'Classification of Elements and Periodicity in Properties', 'https://ncert.nic.in/textbook/pdf/kech103.pdf', 'Compare measured radii with models that use the same scale for atoms in a group or period.', 'periodic table effective nuclear charge radius group period picometres shielding'),
  grade11('ram-and-secondary-storage', 'RAM and Secondary Storage', 'Technology', 'Computer System', 'https://ncert.nic.in/textbook/pdf/keip101.pdf', 'Follow a draft through RAM, saving and a simulated power cycle.', 'informatics practices RAM volatile memory processor secondary storage save restart'),
  grade11('evidence-for-five-kingdoms', 'Evidence for Five Kingdoms', 'Biology', 'Biological Classification', 'https://ncert.nic.in/textbook/pdf/kebo102.pdf', 'Reveal cell structures and nutrition traits to compare five representative kingdoms.', 'whittaker monera protista fungi plantae animalia cell wall nucleus nutrition'),
  grade11('ordered-pairs-and-functions', 'Ordered Pairs and Functions', 'Mathematics', 'Relations and Functions', 'https://ncert.nic.in/textbook/pdf/kemh102.pdf', 'Build a relation from ordered pairs and see when it represents a function.', 'cartesian product ordered pairs mapping domain range vertical line test'),
  grade11('motion-on-a-straight-track', 'Motion on a Straight Track', 'Physics', 'Motion in a Straight Line', 'https://ncert.nic.in/textbook/pdf/keph102.pdf', 'Move a 3D cart and read its changing velocity from the slope of a position–time graph.', 'kinematics velocity acceleration position differentiation graph motion straight line'),
  grade11('taxonomic-hierarchy', 'Taxonomic Hierarchy', 'Biology', 'The Living World', 'https://ncert.nic.in/textbook/pdf/kebo101.pdf', 'Trace two familiar animals through the classification hierarchy and find their shared group.', 'classification taxonomy binomial genus family species order class organism'),
  grade11('empirical-and-molecular-formula', 'Empirical and Molecular Formula', 'Chemistry', 'Some Basic Concepts of Chemistry', 'https://ncert.nic.in/textbook/pdf/kech101.pdf', 'Analyze a virtual sample and use composition and molar mass to determine both formulas.', 'percentage composition empirical formula molecular formula elemental analysis ratio molar mass'),
  grade11('limiting-reactant', 'Limiting Reagent', 'Chemistry', 'Some Basic Concepts of Chemistry', 'https://ncert.nic.in/textbook/pdf/kech101.pdf', 'Watch atoms regroup, then change the reactant amounts and measure the theoretical yield.', 'stoichiometry limiting reagent mole balanced equation excess reactant molecular conservation'),
  grade11('length-area-and-volume', 'Length, Area and Volume', 'Physics', 'Units and Measurements', 'https://ncert.nic.in/textbook/pdf/keph101.pdf', 'Change the unit and side of a 3D cube to see how length, area and volume scale.', 'dimensional analysis measurement length area volume si centimetre meter cube'),
  grade11('sets-and-venn-regions', 'Sets and Venn Regions', 'Mathematics', 'Sets', 'https://ncert.nic.in/textbook/pdf/kemh101.pdf', 'Move elements between sets and watch union, intersection, difference and complement update.', 'venn diagram union intersection difference complement membership'),
  grade11('logic-gates-and-truth-tables', 'Logic Gates and Truth Tables', 'Technology', 'Brief Overview of Python', 'https://ncert.nic.in/textbook/pdf/keip103.pdf', 'Trace signals through gates and measure every row of a truth table.', 'digital logic gates boolean and or xor nand nor not truth tables'),
  {
    id: 'states-of-matter', name: 'States of Matter', subject: 'Chemistry', icon: 'H₂O',
    topics: 'solid liquid gas ice steam H2O heating cooling boiling melting freezing evaporation condensation temperature phase changes molecules',
    grades: [6, 7, 9], description: 'Investigate how water changes between solid, liquid and gas.',
    classDescriptions: {
      6: 'Heat and cool water to turn ice into liquid water and water vapour.',
      7: 'Compare warm and chilled lids to see where water droplets form.',
      9: 'Change the temperature and observe how particles move as water melts and boils.',
    },
  },
  {
    id: 'binary-switchboard', name: 'Binary Switchboard', subject: 'Technology', icon: '01', class11Order: 101, class11Chapter: 'Computer System',
    topics: 'bits byte base 2 decimal conversion computing computer science unsigned numbers digital switches place values powers of two',
    grades: [7, 8, 9, 11], description: 'Explore how computers represent numbers with bits.',
    classDescriptions: {
      7: 'Use four switches to build small numbers from binary place values.',
      8: 'Encode a decimal number using the eight bits in a byte.',
      9: 'Add binary digits and follow the carry into the next column.',
      11: 'Investigate unsigned overflow at the limit of an eight-bit number.',
    },
  },
  {
    id: 'trigonometric-ratios', name: 'Trigonometric Ratios', subject: 'Mathematics', icon: 'θ', class11Order: 103, class11Chapter: 'Trigonometric Functions',
    topics: 'maths trigonometry graphs functions sine cosine tangent cotangent secant cosecant sin cos tan cot sec csc cosec theta angles degrees wave opposite adjacent hypotenuse',
    grades: [10, 11], description: 'Explore the six trigonometric ratios and see how their values change with the angle.',
    classDescriptions: {
      10: 'Change an acute angle in a right triangle and compare its side lengths and ratios.',
      11: 'Trace an angle on the unit circle to connect radians, quadrants and signed function values.',
    },
  },
  {
    id: 'projectile-motion', name: 'Projectile Motion', subject: 'Physics', icon: '↗', class11Order: 103, class11Chapter: 'Motion in a Plane', source: 'https://ncert.nic.in/textbook/pdf/keph103.pdf',
    topics: 'mechanics kinematics horizontal range launch angle trajectory parabola parabolic motion initial velocity gravity gravitational acceleration maximum height time of flight',
    grades: [11], description: 'Launch a projectile and measure how its speed and angle change its path.',
  },
  {
    id: 'structure-of-the-atom', name: 'Structure of the Atom', subject: 'Chemistry', icon: 'Z', class11Order: 102, class11Chapter: 'Structure of Atom',
    topics: 'atoms electrons protons neutrons nucleus atomic number mass number subatomic particles Thomson Rutherford Bohr Millikan oil drop gold foil quantum orbitals probability clouds energy levels',
    grades: [11], description: 'Explore atomic models, build ions and isotopes, and investigate the evidence behind them.',
  },
];

export const classes = [...new Set(labs.flatMap(lab => lab.grades))]
  .sort((a, b) => a - b)
  .map(grade => {
    const gradeLabs = labs.filter(lab => lab.grades.includes(grade));
    const available = grade === 11 ? orderClass11Labs(gradeLabs) : gradeLabs;
    return {
      grade,
      summary: [...new Set(available.map(lab => lab.subject))].join(' · '),
      labCount: available.length,
    };
  });
