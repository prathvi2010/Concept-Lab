function topic(number, name, description, rule, examples, question, answers, correct) {
  return {
    number,
    name,
    description,
    model: {
      rule, question, answers, correct,
      examples: examples.map(([input, output, reason]) => ({ input, output, reason })),
      explanation: rule,
    },
  };
}

const physics = [
  topic(1, 'Coulomb force', 'Follow animated force vectors, then move two charges on a measurement track to test the inverse-square law.', '|F| = k|q₁q₂|/r². Like charges repel and unlike charges attract.', [
    ['+1 μC and +1 μC, 1 m apart', '9.0 mN, repulsive', 'Both charges are positive.'],
    ['+1 μC and −1 μC, 2 m apart', '2.25 mN, attractive', 'Twice the distance gives one quarter of the force magnitude.'],
    ['+1 μC and +1 μC, 3 m apart', '1.0 mN, repulsive', 'Three times the distance gives one ninth of the force magnitude.'],
  ], 'If the distance is halved, how does the force magnitude change?', ['It doubles', 'It quadruples', 'It halves'], 1),
  topic(1, 'Electric field and Gauss’s law', 'Follow a charge across a Gaussian surface, then measure how the local field and net flux respond.', 'Net flux through a closed surface equals its net enclosed charge divided by ε₀.', [
    ['One +q charge inside a sphere', '+q/ε₀', 'Positive net flux leaves the sphere.'],
    ['One +q charge outside a sphere', '0', 'The flux entering and leaving balances.'],
    ['A +q and a −q charge inside', '0', 'The enclosed charges sum to zero.'],
  ], 'Move a positive charge from the centre of the sphere to another point inside. What happens to its net flux?', ['It increases', 'It decreases', 'It stays the same'], 2),
  topic(2, 'Parallel plate capacitance', 'Watch a dielectric slide between the plates and compare what stays fixed with the battery connected or disconnected.', 'For plates in air with negligible edge effects, C ≈ ε₀A/d.', [
    ['Plate area doubles; gap fixed', '2C', 'The capacitance scales with area.'],
    ['Plate gap doubles; area fixed', 'C/2', 'The capacitance is inversely proportional to the gap.'],
  ], 'What happens if both area and gap double?', ['Same capacitance', 'Four times the capacitance', 'Half the capacitance'], 0),
  topic(3, 'Resistance and current', 'Follow animated current through series and parallel paths, then rewire the circuit and measure both resistors.', 'At fixed temperature an ohmic resistor obeys I = V/R.', [
    ['6 V across 2 Ω', '3 A', 'Divide six volts by two ohms.'],
    ['6 V across 6 Ω', '1 A', 'Tripling the resistance gives one third of the current.'],
  ], 'What current flows through 4 Ω at 12 V?', ['2 A', '3 A', '8 A'], 1),
  topic(4, 'Magnetic force on a charge', 'Rotate a 3D trajectory and vary speed, field, angle and charge to compare straight, circular and helical paths.', 'The force magnitude is |q|vB sin θ, where θ is the angle between velocity and field.', [
    ['Velocity parallel to field', 'Zero force', 'sin 0° equals zero.'],
    ['Velocity perpendicular to field', 'Maximum force', 'sin 90° equals one.'],
  ], 'What fraction of the maximum force acts at 30°?', ['One quarter', 'One half', 'All'], 1),
  topic(5, 'Response to a magnetic field', 'Rotate 3D material samples, reverse the applied field, and compare their magnetisation.', 'Diamagnetic substances magnetise weakly opposite to the field. Paramagnetic substances magnetise weakly along it.', [
    ['Bismuth in a magnetic field', 'Weak opposite magnetisation', 'Bismuth is diamagnetic.'],
    ['Aluminium in a magnetic field', 'Weak aligned magnetisation', 'Aluminium is paramagnetic.'],
  ], 'Which type has negative magnetic susceptibility?', ['Diamagnetic', 'Paramagnetic', 'Ferromagnetic'], 0),
  topic(6, 'Induction in a coil', 'Turn a 3D generator coil and compare magnetic flux with induced emf on synchronized traces.', 'For a coil, |emf| = N × |rate of change of flux per turn|.', [
    ['50 turns; flux changes 0.02 Wb in 1 s', '1 V average emf', 'The flux linkage changes by 1 Wb-turn.'],
    ['50 turns; flux stays constant', '0 V', 'The rate of change is zero.'],
  ], 'What happens to the average emf if the same flux change takes half the time?', ['Halves', 'Doubles', 'Stays fixed'], 1),
  topic(7, 'AC resonance', 'Tune a 3D series RLC circuit and compare its live current–frequency response.', 'Resonance occurs at ω = 1/√(LC), where inductive and capacitive reactances cancel.', [
    ['ω = half the resonance frequency', 'Net capacitive reactance', '1/(ωC) is larger than ωL.'],
    ['ω = resonance frequency', 'Zero net reactance', 'Only the resistance contributes to the impedance.'],
    ['ω = twice the resonance frequency', 'Net inductive reactance', 'ωL is larger than 1/(ωC).'],
  ], 'For fixed voltage amplitude, where is the current amplitude greatest?', ['At resonance', 'At all frequencies equally', 'Where reactance is greatest'], 0),
  topic(8, 'Frequency and wavelength', 'Rotate a 3D electromagnetic wave and measure how changing frequency affects crest spacing.', 'In vacuum, a higher frequency gives a shorter wavelength because λ = c/f.', [
    ['100 MHz radio wave', '3 m', 'Use c ≈ 3 × 10⁸ m/s.'],
    ['300 MHz radio wave', '1 m', 'Tripling frequency divides wavelength by three.'],
  ], 'Which has a shorter wavelength in vacuum?', ['Radio wave', 'Visible light', 'Both are equal'], 1),
  topic(9, 'Image formation by a convex lens', 'Place an object at different distances from a converging lens.', 'For a thin converging lens, an object beyond f produces a real image. An object inside f produces a virtual, erect image.', [
    ['Object at 2f', 'Real inverted image at 2f', 'The image is the same size as the object.'],
    ['Object at f/2', 'Virtual erect image', 'The refracted rays diverge and appear to come from the object side.'],
  ], 'Where is a real image when the object is beyond 2f?', ['Between f and 2f', 'Inside f', 'At infinity'], 0),
  topic(10, 'Double-slit fringe spacing', 'Rotate the double-slit bench, move a screen probe, and measure how fringe spacing changes.', 'Under the small-angle approximation, fringe spacing is β = λD/d.', [
    ['λ = 600 nm, D = 1 m, d = 0.3 mm', '2 mm', 'The ratio D/d scales the wavelength.'],
    ['λ = 600 nm, D = 1 m, d = 0.6 mm', '1 mm', 'Doubling d halves β.'],
  ], 'What happens to the fringe spacing if D doubles?', ['Doubles', 'Halves', 'Stays fixed'], 0),
  topic(11, 'Photoelectric threshold', 'Illuminate a metal, adjust collector bias, and measure the stopping potential.', 'Emission requires hν ≥ φ. The maximum kinetic energy is hν − φ.', [
    ['Photon energy 2 eV; work function 3 eV', 'No emission', 'The incident photon is below threshold.'],
    ['Photon energy 5 eV; work function 3 eV', '2 eV maximum kinetic energy', 'The work function is subtracted from the incident energy.'],
  ], 'What is the maximum kinetic energy for 4 eV photons and a work function of 3 eV?', ['1 eV', '3 eV', '7 eV'], 0),
  topic(12, 'Hydrogen energy levels', 'Trigger transitions in a 3D Bohr model and record hydrogen’s spectral lines.', 'The energy emitted in a transition equals Eᵢ − E𝒻, where Eₙ = −13.6/n² eV for hydrogen.', [
    ['n = 2 to n = 1', '10.20 eV', 'The initial and final levels are −3.40 eV and −13.60 eV.'],
    ['n = 3 to n = 1', '12.09 eV', 'The larger drop produces a more energetic photon.'],
  ], 'Which transition absorbs a photon?', ['2 → 1', '1 → 2', '3 → 2'], 1),
  topic(13, 'Binding energy per nucleon', 'Inspect 3D nuclei and plot total and per-nucleon binding energy from isotope masses.', 'Binding energy per nucleon equals the total binding energy divided by the mass number.', [
    ['28 MeV total for 4 nucleons', '7 MeV per nucleon', 'Divide the total by four.'],
    ['480 MeV total for 60 nucleons', '8 MeV per nucleon', 'Divide the total by sixty.'],
  ], 'What is the average for 56 MeV and 7 nucleons?', ['7 MeV', '8 MeV', '49 MeV'], 1),
  topic(14, 'The p–n junction diode', 'Inspect a 3D junction and measure the diode current under forward and reverse bias.', 'Forward bias lowers the junction barrier. Reverse bias raises it.', [
    ['p side connected to positive terminal', 'Forward bias', 'The applied field reduces the depletion barrier.'],
    ['p side connected to negative terminal', 'Reverse bias', 'The applied field widens the depletion region.'],
  ], 'Which bias allows substantial current in ordinary diode operation?', ['Forward bias', 'Reverse bias', 'Both equally'], 0),
];

const chemistry = [
  topic(1, 'Molarity and dilution', 'Dilute a 3D solution without changing its dissolved amount, then compare saved molarity readings.', 'Molarity is moles of solute divided by litres of solution.', [
    ['0.5 mol in 1 L of solution', '0.5 mol/L', 'Divide 0.5 by 1.'],
    ['0.5 mol diluted to 2 L', '0.25 mol/L', 'The amount of solute stays fixed while volume doubles.'],
  ], 'What is the molarity of 0.2 mol in 0.5 L?', ['0.1 mol/L', '0.4 mol/L', '2.5 mol/L'], 1),
  topic(1, 'Freezing point depression', 'Cool water and a glucose solution together in a 3D bath and compare when ice first forms.', 'For dilute glucose solutions, the freezing point depression is Kf × molality.', [
    ['0.1 mol/kg glucose in water', '0.186 °C depression', 'For water, Kf ≈ 1.86 °C kg/mol.'],
    ['0.2 mol/kg glucose in water', '0.372 °C depression', 'Twice the molality gives twice the depression.'],
  ], 'As glucose molality increases, what happens to the freezing point?', ['It rises', 'It falls', 'It stays fixed'], 1),
  topic(2, 'Galvanic cell voltage', 'Change electrodes and ion concentrations in a 3D galvanic cell and compare its emf.', 'The standard cell voltage is the cathode’s reduction potential minus the anode’s reduction potential.', [
    ['Cu cathode +0.34 V; Zn anode −0.76 V', '1.10 V', 'Subtracting a negative potential increases the voltage.'],
    ['Ag cathode +0.80 V; Cu anode +0.34 V', '0.46 V', 'Subtract the Cu reduction potential.'],
  ], 'Where does oxidation take place?', ['Anode', 'Cathode', 'Salt bridge'], 0),
  topic(3, 'First-order half-life', 'Sample a 3D reaction vessel and compare how reactant concentration changes over equal half-lives.', 'Each half-life removes half of the amount remaining. For a first-order reaction, t½ = ln 2/k.', [
    ['One half-life elapsed', '50% remains', 'Multiply the initial quantity by one half.'],
    ['Three half-lives elapsed', '12.5% remains', 'Multiply by one half three times.'],
  ], 'How much remains after two half-lives?', ['12.5%', '25%', '50%'], 1),
  topic(4, 'Unpaired d electrons', 'Fill d orbitals, rotate their 3D shapes and compare predicted spin-only magnetic moments.', 'Unpaired electrons give a paramagnetic response. A filled d subshell has zero unpaired d electrons.', [
    ['Cu²⁺, 3d⁹', 'One unpaired d electron', 'Four orbitals are paired and one is singly occupied.'],
    ['Zn²⁺, 3d¹⁰', 'Zero unpaired d electrons', 'All five d orbitals are paired.'],
  ], 'Which ion has a filled 3d subshell?', ['Cu²⁺', 'Zn²⁺', 'Both'], 1),
  topic(5, 'Coordination number', 'Rotate five 3D complexes and highlight individual ligands to count their donor atoms.', 'Coordination number counts donor atoms. A bidentate ligand contributes two donor atoms.', [
    ['[Co(NH₃)₆]³⁺', 'Coordination number 6', 'Each ammonia supplies one donor atom.'],
    ['[Ag(NH₃)₂]⁺', 'Coordination number 2', 'Two ammonia ligands each supply one donor atom.'],
    ['[Co(en)₃]³⁺', 'Coordination number 6 with three ligands', 'Each en ligand coordinates through two nitrogen atoms.'],
  ], 'What is the coordination number of [Ni(CO)₄]?', ['2', '4', '8'], 1),
  topic(6, 'Substitution mechanisms', 'Rotate 3D reaction stages and compare inversion and the planar intermediate in SN2 and SN1.', 'Primary substrates typically favour SN2 under suitable conditions. Tertiary substrates can favour SN1 in an ionising medium.', [
    ['Primary alkyl halide with a strong nucleophile in a polar aprotic solvent', 'SN2 favoured', 'The nucleophile can approach the less hindered carbon.'],
    ['Tertiary alkyl halide in an ionising medium, considering substitution only', 'SN1 favoured', 'The tertiary carbocation is comparatively more stable.'],
  ], 'Which route has a carbocation intermediate?', ['SN1', 'SN2', 'Both'], 0),
  topic(7, 'Alcohol, phenol or ether?', 'Rotate structural isomers and highlight oxygen’s bonds to distinguish alcohols, phenols and ethers.', 'Alcohols have OH on a saturated carbon. Phenols have OH directly on an aromatic ring. Ethers have oxygen between two carbon groups.', [
    ['C₆H₅OH', 'Phenol', 'OH is directly attached to the aromatic ring.'],
    ['CH₃OCH₃', 'Ether', 'Oxygen links two methyl groups.'],
    ['C₂H₅OH', 'Alcohol', 'OH is attached to a saturated carbon.'],
  ], 'What is C₆H₅CH₂OH?', ['Alcohol', 'Phenol', 'Ether'], 0),
  topic(8, 'Carbonyl and carboxyl groups', 'Build 3D aldehydes, ketones and carboxylic acids by swapping groups around the carbonyl carbon.', 'An aldehyde has a carbonyl carbon bonded to hydrogen. A ketone has two carbon groups attached. A carboxylic acid has OH on the carbonyl carbon.', [
    ['CH₃CHO', 'Aldehyde', 'The carbonyl carbon is bonded to H.'],
    ['CH₃COCH₃', 'Ketone', 'The carbonyl carbon is bonded to two methyl groups.'],
    ['CH₃COOH', 'Carboxylic acid', 'The carbonyl and hydroxy groups share a carbon.'],
  ], 'How is HCOOH classified?', ['Aldehyde', 'Ketone', 'Carboxylic acid'], 2),
  topic(9, 'Classifying amines', 'Rotate amine isomers and count the carbon groups bonded directly to nitrogen.', 'A primary, secondary or tertiary amine has one, two or three carbon groups bonded to nitrogen, respectively.', [
    ['CH₃NH₂', 'Primary amine', 'Nitrogen is bonded to one methyl group.'],
    ['(CH₃)₂NH', 'Secondary amine', 'Nitrogen is bonded to two methyl groups.'],
  ], 'How is (CH₃)₃N classified?', ['Primary', 'Secondary', 'Tertiary'], 2),
  topic(10, 'Reducing and non-reducing sugars', 'Rotate maltose and sucrose, trace their glycosidic bonds, and open maltose’s reducing ring.', 'A free anomeric centre in these sugars allows ring opening and reducing behaviour.', [
    ['Maltose', 'Reducing sugar', 'One anomeric centre is free.'],
    ['Sucrose', 'Non-reducing sugar', 'Both anomeric centres are involved in the glycosidic bond.'],
  ], 'Which disaccharide has both anomeric centres involved in the bond?', ['Maltose', 'Sucrose', 'Both'], 1),
];

const biology = [
  topic(1, 'Pollination pathways', 'Transfer pollen between 3D flowers and compare autogamy, geitonogamy and xenogamy.', 'Geitonogamy transfers pollen between flowers on one plant. Xenogamy transfers it between different plants of the same species.', [
    ['Anther to stigma of the same flower', 'Autogamy', 'Both structures are on one flower.'],
    ['Flowers on the same plant', 'Geitonogamy', 'The flowers share a parent plant.'],
    ['Flowers on different plants of the same species', 'Xenogamy', 'The pollen comes from another plant.'],
  ], 'Which pathway transfers pollen between plants?', ['Autogamy', 'Geitonogamy', 'Xenogamy'], 2),
  topic(1, 'Double fertilisation', 'Rotate a 3D embryo sac and trigger the two fusions to compare the 2n and 3n products.', 'One male gamete fuses with the egg. The other fuses with the two polar nuclei.', [
    ['Male gamete + egg', 'Diploid zygote', 'Two haploid nuclei contribute to the zygote.'],
    ['Male gamete + two polar nuclei', 'Triploid primary endosperm nucleus', 'Three haploid nuclei contribute to the product.'],
  ], 'Which fusion product develops into the embryo?', ['Zygote', 'Primary endosperm nucleus', 'Pollen grain'], 0),
  topic(2, 'From ovulation to implantation', 'Step through six early development stages in a rotatable anatomical model.', 'Fertilisation usually occurs near the ampullary–isthmic junction of the oviduct. The blastocyst implants in the uterine endometrium.', [
    ['Sperm and oocyte fuse', 'Oviduct', 'The resulting zygote divides as it travels toward the uterus.'],
    ['Blastocyst attaches', 'Uterine endometrium', 'Implantation embeds the blastocyst in the uterine lining.'],
  ], 'Which stage implants?', ['Oocyte', 'Blastocyst', 'Sperm'], 1),
  topic(3, 'Contraceptive mechanisms', 'Compare barrier and ovulation-suppression mechanisms with a rotatable pathway model.', 'Barrier methods physically limit sperm passage. Some hormonal methods suppress ovulation.', [
    ['Physical barrier stops sperm passage', 'Barrier method', 'The method acts through physical separation.'],
    ['Hormonal signal suppresses ovulation', 'Hormonal method', 'The method acts through endocrine regulation.'],
  ], 'Which category includes condoms?', ['Barrier', 'Hormonal', 'Surgical'], 0),
  topic(4, 'Monohybrid inheritance', 'Sample offspring on a 3D Punnett board and compare observed counts with Mendelian predictions.', 'Each offspring gets one allele from each parent. With complete dominance, Tt has the dominant phenotype.', [
    ['Tt × Tt', '3 tall : 1 dwarf expected', 'TT, Tt and tT are tall. Only tt is dwarf.'],
    ['Tt × tt', '1 tall : 1 dwarf expected', 'Half of the expected offspring are Tt and half are tt.'],
  ], 'What fraction of offspring from Tt × Tt are expected to be heterozygous?', ['One quarter', 'One half', 'Three quarters'], 1),
  topic(5, 'Complementary base pairing', 'Change a base in a rotatable DNA helix and inspect its complementary base and hydrogen bonds.', 'In DNA, adenine pairs with thymine and guanine pairs with cytosine.', [
    ['Adenine exposed', 'Thymine pairs', 'This is the A–T base pair.'],
    ['Guanine exposed', 'Cytosine pairs', 'This is the G–C base pair.'],
  ], 'What pairs with cytosine?', ['Adenine', 'Guanine', 'Thymine'], 1),
  topic(6, 'Hardy–Weinberg proportions', 'Watch genotype probabilities change with the allele pool, then compare them with a simulated sample.', 'Under Hardy–Weinberg assumptions, the expected genotype frequencies are p², 2pq and q².', [
    ['p = 0.5 and q = 0.5', '50% heterozygotes', '2 × 0.5 × 0.5 = 0.5.'],
    ['p = 0.8 and q = 0.2', '32% heterozygotes', '2 × 0.8 × 0.2 = 0.32.'],
  ], 'If q = 0.2, what fraction is expected to have two copies of the q allele?', ['4%', '20%', '32%'], 0),
  topic(7, 'Innate and adaptive immunity', 'Use a 3D model to compare an innate barrier with primary and memory responses to imaginary antigens.', 'Innate defences are broadly acting. Adaptive responses recognise specific antigens and can establish memory.', [
    ['Skin blocks entry', 'Innate defence', 'An intact surface provides a physical barrier.'],
    ['Antigen-specific memory cells respond', 'Adaptive defence', 'Memory can support a stronger response to a later encounter.'],
  ], 'Which defence uses antibody specificity?', ['Innate', 'Adaptive', 'Physical barrier only'], 1),
  topic(8, 'Microbes in food and treatment', 'Compare milk coagulation and secondary treatment in a 3D process vessel.', 'Microbes transform available substrates. The product or outcome depends on the context.', [
    ['Lactic acid bacteria acting in milk', 'Milk acidifies', 'Lactic acid contributes to curd formation.'],
    ['Aerobic microbial flocs in secondary sewage treatment', 'Organic load decreases', 'Flocs consume part of the biodegradable organic material.'],
  ], 'What typically happens to biochemical oxygen demand during secondary sewage treatment?', ['It falls', 'It rises', 'It always stays constant'], 0),
  topic(9, 'Size separation on a gel', 'Watch fragments separate by size, then match sample bands to a reference lane.', 'Under the same ordinary gel conditions, smaller linear DNA fragments tend to migrate farther than larger ones.', [
    ['Compare a short fragment with a long fragment', 'Short fragment travels farther', 'Smaller fragments move more easily through the gel matrix.'],
    ['Compare two fragments of the same length and form', 'Similar migration distances', 'The model holds electrical and gel conditions constant.'],
  ], 'Which fragment is usually nearer the starting well?', ['Shorter fragment', 'Longer fragment', 'All fragments equally'], 1),
  topic(10, 'Recombinant insulin and diagnostic tests', 'Inspect insulin chains in 3D and compare matching, different and blank marker samples.', 'Biotechnology can supply a therapeutic protein or support a diagnostic measurement.', [
    ['Recombinant human insulin product', 'Therapeutic protein', 'Insulin helps regulate blood glucose.'],
    ['Test detects a specific biomarker in a sample', 'Diagnostic evidence', 'The measured marker can inform interpretation of the sample.'],
  ], 'Which example involves a therapeutic protein?', ['Insulin product', 'Marker test', 'Neither'], 0),
  topic(11, 'Population interactions', 'Test resource sharing in a 3D model and compare competition, mutualism and predation.', 'Mutualism benefits both partners. Competition imposes a cost on both. Predation benefits the predator and harms the prey.', [
    ['Both species benefit', 'Mutualism', 'Each partner receives a benefit.'],
    ['Both species are limited by the same resource', 'Competition', 'Resource use by one reduces availability to the other.'],
    ['One animal consumes another', 'Predation', 'The consumer gains at the expense of its prey.'],
  ], 'Which interaction has two negative effects?', ['Mutualism', 'Competition', 'Predation'], 1),
  topic(12, 'Energy through trophic levels', 'Follow energy up a pyramid and test how transfer efficiency affects higher trophic levels.', 'With a 10% transfer assumption, each successive trophic level receives about one tenth of the previous level’s energy.', [
    ['Producers start at 1000 energy units; one transfer', '100 energy units', 'Multiply by 0.1 once.'],
    ['Producers start at 1000 energy units; two transfers', '10 energy units', 'Multiply by 0.1 twice.'],
  ], 'How much is available after three transfers from 1000 units?', ['1 unit', '10 units', '100 units'], 0),
  topic(13, 'Conservation strategies', 'Spend five credits on habitat protection and seed banking, then test what survives a dry season or flood.', 'In situ conservation protects species in their natural habitat. Ex situ conservation takes place outside that habitat.', [
    ['Plants protected within a biosphere reserve', 'In situ', 'The organisms remain within their natural ecosystem.'],
    ['Seeds preserved in a seed bank', 'Ex situ', 'Seeds are held in a separate conservation facility.'],
  ], 'How is protection in a national park classified?', ['In situ', 'Ex situ', 'Both by definition'], 0),
];

const mathematics = [
  topic(1, 'Equivalence relations', 'Fill an ordered-pair grid and find counterexamples to the equivalence properties.', 'An equivalence relation is reflexive, symmetric and transitive.', [
    ['a and b leave the same remainder on division by 3', 'Equivalence relation', 'Equality of remainders has all three properties.'],
    ['a ≤ b', 'Fails symmetry', '1 ≤ 2, but 2 ≤ 1 is false.'],
  ], 'Which property requires a to be related to itself?', ['Reflexivity', 'Symmetry', 'Transitivity'], 0),
  topic(1, 'One-to-one and onto mappings', 'Rewire an arrow diagram and check for collisions and unused targets.', 'One-to-one means distinct inputs have distinct images. Onto means every codomain element is reached.', [
    ['{1, 2} → {a, b}. 1 ↦ a, 2 ↦ b', 'Bijective', 'Each output is reached exactly once.'],
    ['{1, 2} → {a, b, c}. 1 ↦ a, 2 ↦ b', 'One-to-one only', 'Distinct outputs are used and c is unused.'],
    ['{1, 2, 3} → {a, b}. 1 ↦ a, 2 ↦ a, 3 ↦ b', 'Onto only', 'Both outputs are reached and two inputs share a.'],
  ], 'Which term means both one-to-one and onto?', ['Reflexive', 'Bijective', 'Symmetric'], 1),
  topic(2, 'Principal values of inverse sine', 'Trace shared sine heights on a unit circle and find the principal angle.', 'The principal range of arcsin is [−π/2, π/2].', [
    ['arcsin(sin π/6)', 'π/6', 'π/6 is in the principal range.'],
    ['arcsin(sin 5π/6)', 'π/6', 'The sine values agree and π/6 is in range.'],
    ['arcsin(sin −π/4)', '−π/4', '−π/4 is in range.'],
  ], 'What is arcsin(sin 3π/4)?', ['π/4', '3π/4', '−π/4'], 0),
  topic(3, 'Matrix multiplication', 'Edit matrix entries and see the selected row and column combine in the product grid.', 'An m × n matrix can multiply an n × p matrix to produce an m × p matrix.', [
    ['(2 × 3) times (3 × 4)', '2 × 4 result', 'The inner dimensions agree.'],
    ['(3 × 4) times (2 × 3)', 'Product undefined', 'The inner dimensions are 4 and 2.'],
  ], 'What are the dimensions of (3 × 2) times (2 × 1)?', ['2 × 2', '3 × 1', '3 × 2'], 1),
  topic(4, 'The 2 × 2 determinant', 'Edit the two rows and inspect how the parallelogram’s area and orientation change.', 'For rows (a, b) and (c, d), the determinant is ad − bc.', [
    ['Rows (2, 1) and (4, 2)', '0', 'The second row is twice the first.'],
    ['Rows (2, 1) and (1, 2)', '3', '2 × 2 − 1 × 1 = 3.'],
  ], 'What happens to the determinant when its two rows are swapped?', ['Its sign reverses', 'Two is added', 'It is squared'], 0),
  topic(5, 'One-sided gradients', 'Compare slopes near the origin and identify a corner.', 'Differentiability at a point requires matching left and right derivative limits.', [
    ['f(x) = |x| at x = 0', 'No derivative at 0', 'The left slope is −1 and the right slope is +1.'],
    ['f(x) = x² at x = 0', 'Derivative 0', 'Both slope limits are zero.'],
  ], 'Is f(x) = |x| continuous at the origin?', ['Yes', 'No', 'Only from the right'], 0),
  topic(6, 'Derivative signs at a turning point', 'Compare the sign changes of slopes for two quadratic curves.', 'A change from negative to positive derivative gives a local minimum. The reverse gives a local maximum.', [
    ['f(x) = x² around x = 0', 'Local minimum', '2x changes from negative to positive.'],
    ['f(x) = −x² around x = 0', 'Local maximum', '−2x changes from positive to negative.'],
  ], 'Which sign change indicates a local maximum?', ['Positive to negative', 'Negative to positive', 'Positive to positive'], 0),
  topic(7, 'Definite integrals and signed area', 'Compare the integral of a simple linear function over different intervals.', 'For f(x) = x, an antiderivative is x²/2. Subtract its lower endpoint value from its upper endpoint value.', [
    ['Integrate x from 0 to 2', '2', 'Evaluate 2²/2 − 0²/2.'],
    ['Integrate x from −2 to 2', '0', 'Signed contributions on the two sides cancel.'],
  ], 'What is the integral of x from −2 to 0?', ['−2', '0', '2'], 0),
  topic(8, 'Area under a straight line', 'Use integration to measure a region bounded by a curve and the x-axis.', 'For f(x) ≥ 0 on an interval, its integral equals the geometric area under its graph.', [
    ['y = 2x, between x = 0 and x = 1', '1 square unit', 'The region is a triangle with base 1 and height 2.'],
    ['y = 2x, between x = 0 and x = 2', '4 square units', 'The base and height both double.'],
  ], 'What is the area under y = 2 from x = 0 to x = 3?', ['3', '5', '6'], 2),
  topic(9, 'Initial conditions', 'Choose the initial value to select a solution from a family of curves.', 'Integrating dy/dx = 2x gives y = x² + C. An initial condition determines C.', [
    ['y(0) = 3', 'y = x² + 3', 'Substituting x = 0 gives C = 3.'],
    ['y(1) = 1', 'y = x²', '1 = 1 + C, so C = 0.'],
  ], 'Which solution satisfies y(2) = 0?', ['y = x² − 4', 'y = x² − 2', 'y = x² + 4'], 0),
  topic(10, 'Dot product and perpendicular vectors', 'Compare the dot products of simple vector pairs.', 'For nonzero vectors, a zero dot product means the vectors are perpendicular.', [
    ['(1, 0, 0) and (0, 1, 0)', 'Dot product 0', 'Every component product is zero.'],
    ['(1, 2, 0) and (2, 1, 0)', 'Dot product 4', 'The component products sum to 2 + 2.'],
  ], 'What is the dot product of (1, 1, 0) with (1, −1, 0)?', ['−1', '0', '2'], 1),
  topic(11, 'Parametric lines in space', 'Move along a line through (1, 0, 2) with direction vector (2, 1, 0).', 'A point on the line is (1, 0, 2) + t(2, 1, 0).', [
    ['t = 1', '(3, 1, 2)', 'Add one direction vector.'],
    ['t = −1', '(−1, −1, 2)', 'Subtract one direction vector.'],
  ], 'Which coordinate stays fixed as t varies?', ['x', 'y', 'z'], 2),
  topic(12, 'Optimisation at feasible corners', 'Compare values of Z = 3x + 2y over a triangle with vertices (0,0), (2,0) and (0,2).', 'A linear objective on this bounded feasible polygon has a maximum at a vertex.', [
    ['Vertex (2, 0)', 'Z = 6', 'Only the x term contributes.'],
    ['Vertex (0, 2)', 'Z = 4', 'Only the y term contributes.'],
    ['Vertex (0, 0)', 'Z = 0', 'Both terms vanish.'],
  ], 'Which vertex maximises Z?', ['(0, 0)', '(0, 2)', '(2, 0)'], 2),
  topic(13, 'Conditional probability', 'Restrict the sample space of a fair die to outcomes matching some information.', 'P(A given B) = P(A ∩ B)/P(B) when P(B) > 0.', [
    ['Probability of rolling 6, given an even result', '1/3', 'One of three even outcomes is 6.'],
    ['Probability of rolling 6, given a result greater than 4', '1/2', 'One of two remaining outcomes is 6.'],
  ], 'Given an odd result, what is the probability of rolling 6?', ['0', '1/3', '1/2'], 0),
];

const computerScience = [
  topic(1, 'Trace try, except and finally', 'Follow Python control flow through successful operations and handled exceptions.', 'When an exception matches an except clause, that clause handles it. The finally block runs on exit from the try statement.', [
    ['int("42") inside try', 'Conversion succeeds, then finally', 'The string represents an integer.'],
    ['int("pear") inside try with except ValueError', 'ValueError handler, then finally', 'The string cannot be converted to an integer.'],
  ], 'Which clause is used for cleanup in both cases?', ['except', 'finally', 'else'], 1),
  topic(2, 'Text file modes', 'Compare what writing and appending do to an existing text file.', 'Opening a file in w mode truncates it. Opening in a mode writes at the end.', [
    ['File contains A. Open in w and write B.', 'B', 'The original content is cleared.'],
    ['File contains A. Open in a and write B.', 'AB', 'The new text follows the original text.'],
  ], 'Which mode adds a new record while keeping existing content?', ['w', 'a', 'r'], 1),
  topic(3, 'Stack operations', 'Follow push and pop operations on a stack with A at the bottom and B at the top.', 'A stack removes the most recently added item first.', [
    ['Pop from [A, B]', 'B removed', 'B is currently on top.'],
    ['Push C onto [A, B], then pop', 'C removed', 'The newest item becomes the top.'],
  ], 'What item is at the top after popping B from [A, B]?', ['A', 'B', 'Neither'], 0),
  topic(4, 'Queue operations', 'Follow enqueue and dequeue on a queue with A at the front and B at the rear.', 'A queue removes the earliest item still waiting.', [
    ['Dequeue from [A, B]', 'A removed', 'A is first in line.'],
    ['Dequeue twice from [A, B]', 'A then B removed', 'B becomes the front after A is removed.'],
  ], 'If C joins the rear of [A, B], who leaves first?', ['A', 'B', 'C'], 0),
  topic(5, 'One pass of bubble sort', 'Trace neighbouring comparisons from left to right.', 'For ascending order, swap neighbouring entries when the left entry is larger.', [
    ['One pass over [3, 1, 2]', '[1, 2, 3]', 'The 3 swaps twice.'],
    ['One pass over [2, 3, 1]', '[2, 1, 3]', 'Only the last pair swaps.'],
  ], 'Where does the greatest element land after a complete first pass?', ['At the start', 'At the end', 'Always in the middle'], 1),
  topic(6, 'Binary search decisions', 'Narrow the search interval in a sorted list.', 'When a target is less than the middle item, search the lower half. When it is greater, search the upper half.', [
    ['Sorted list [2, 4, 6, 8, 10]; find 4', 'Keep lower half', '4 is less than the middle item 6.'],
    ['Sorted list [2, 4, 6, 8, 10]; find 10', 'Keep upper half', '10 is greater than 6.'],
  ], 'What property permits binary search to discard half the interval?', ['Sorted order', 'Duplicated entries', 'Even list length'], 0),
  topic(7, 'Categorical and numerical data', 'Choose how to interpret fields in a school dataset.', 'Numerical quantities support arithmetic. Categorical labels identify groups or entities.', [
    ['Daily visitor count', 'Numerical', 'Counts can be added and averaged.'],
    ['Student ID', 'Categorical identifier', 'The digits label a record.'],
  ], 'Which field is a numerical quantity?', ['House colour', 'Postal code', 'Elapsed time'], 2),
  topic(8, 'Primary and foreign keys', 'Connect students in one table to records in another table.', 'A primary key uniquely identifies each row. A foreign key references a key in another table.', [
    ['StudentID in the Students table', 'Primary key', 'Each student has one unique ID.'],
    ['StudentID in a Loans table with multiple loans per student', 'Foreign key', 'Several loans may reference the same student.'],
  ], 'May two rows have the same primary key?', ['Yes', 'No', 'Only if both are nonempty'], 1),
  topic(9, 'Filter rows and select columns', 'Compare projections and filters on a classroom table.', 'SELECT names columns to return. WHERE specifies which rows qualify.', [
    ['SELECT name FROM Students', 'Names from all rows', 'There is no row filter.'],
    ['SELECT name FROM Students WHERE score >= 80', 'Names from qualifying rows', 'The filter keeps scores at or above 80.'],
  ], 'Which clause limits the result to qualifying rows?', ['SELECT', 'FROM', 'WHERE'], 2),
  topic(10, 'Network topologies', 'Compare star and mesh connections in a small conceptual network.', 'A star uses a central connecting device. A full mesh connects every pair directly.', [
    ['Four computers link to one central switch', 'Star', 'Each computer uses its own link to the switch.'],
    ['Four computers each link to all the others', 'Full mesh', 'Every pair has a direct link.'],
  ], 'How many pairwise links does a full mesh of four nodes need?', ['4', '6', '12'], 1),
  topic(11, 'Transmission modes', 'Compare communication channels by their directions of transmission.', 'Simplex is one-way. Half-duplex alternates directions. Full-duplex supports simultaneous transmission in both directions.', [
    ['A push-to-talk radio pair', 'Half-duplex', 'Either can transmit, with one speaking at a time.'],
    ['A telephone conversation', 'Full-duplex', 'Both people can speak and listen simultaneously.'],
    ['A one-way broadcast to a receiver', 'Simplex', 'The receiver sends nothing back on this channel.'],
  ], 'Which mode permits communication in both directions at once?', ['Simplex', 'Half-duplex', 'Full-duplex'], 2),
  topic(12, 'Confidentiality and integrity', 'Match defensive safeguards to the properties they protect.', 'Confidentiality restricts access. Integrity protects against unauthorized or unintended changes.', [
    ['Only approved staff can read a private file', 'Confidentiality', 'Read access is restricted.'],
    ['A trusted checksum comparison detects accidental file changes', 'Integrity check', 'A changed value can indicate changed contents.'],
  ], 'Which property concerns whether stored data was changed?', ['Integrity', 'Confidentiality', 'Availability'], 0),
  topic(13, 'Project test cases', 'Choose checks for a school library tool that reports the total number of loans.', 'A useful project test includes inputs, expected results and a comparison to actual output.', [
    ['No loan rows', 'Expected total 0', 'The empty dataset tests a boundary.'],
    ['Three loan rows across two students', 'Expected total 3', 'The result counts loans, including repeat borrowers.'],
  ], 'Which test best checks an empty input boundary?', ['No rows', 'Three rows', 'One hundred rows'], 0),
];

const informatics = [
  topic(1, 'SQL aggregate functions', 'Apply aggregate functions to a sample marks column containing 10, 20 and 30.', 'SUM adds numeric values. AVG divides the sum by the number of non-null values.', [
    ['SUM(marks)', '60', 'Add the three values.'],
    ['AVG(marks)', '20', 'Divide 60 by three.'],
  ], 'What is MAX(marks) for these values?', ['10', '20', '30'], 2),
  topic(2, 'Pandas selection', 'Compare label-based and position-based selection in a Series indexed by red and blue.', 'Use loc for an index label and iloc for a zero-based position.', [
    ['Values red = 4, blue = 7. Select loc["blue"].', '7 via label', 'Pandas looks up the index label blue.'],
    ['Values red = 4, blue = 7. Select iloc[0].', '4 via position', 'The first item occupies position zero.'],
  ], 'Which accessor selects by numeric position?', ['loc', 'iloc', 'groupby'], 1),
  topic(3, 'Group and aggregate data', 'Summarise sales A = 3, A = 5 and B = 2 by group.', 'Group by category, then calculate an aggregate such as sum or mean within each group.', [
    ['Group by category and compute sum', 'A = 8, B = 2', 'Add values within each category.'],
    ['Group by category and compute mean', 'A = 4, B = 2', 'Average values within each category.'],
  ], 'What does the count of values for group A return?', ['1', '2', '8'], 1),
  topic(4, 'Choose a Matplotlib plot', 'Compare plot types for different questions about the data.', 'A line plot can show change over time. A bar chart compares categories, and a histogram shows the distribution of numeric observations.', [
    ['Compare totals for four clubs', 'Bar chart', 'Each club gets a separate bar.'],
    ['Show the distribution of 200 heights', 'Histogram', 'Measurements are grouped into numeric intervals.'],
    ['Show daily attendance over a month', 'Line plot', 'Connecting successive values highlights the trend.'],
  ], 'Which plot uses numeric bins to represent frequencies?', ['Histogram', 'Bar chart of club names', 'Line plot'], 0),
  topic(5, 'Browser and web server', 'Trace what a browser and server do when someone opens a web page.', 'The browser sends a request. The web server responds with a resource or a status.', [
    ['Browser requests an existing page', 'Server sends a page response', 'The browser interprets the response.'],
    ['Browser requests a page that does not exist', 'Server can respond with 404', 'The status reports that the resource was not found.'],
  ], 'Which application ordinarily renders the returned web page for its user?', ['Router', 'Browser', 'DNS resolver'], 1),
  topic(6, 'Digital footprints', 'Compare information shared deliberately with data recorded when using a service.', 'An active footprint comes from deliberate sharing. A passive footprint can be recorded during ordinary use.', [
    ['Publish a public profile update', 'Active footprint', 'You deliberately share the update.'],
    ['A site automatically records a visit', 'Passive footprint', 'The visit generates data through ordinary use.'],
  ], 'Which example is deliberate sharing?', ['A public photo post', 'An automatic access log', 'An automatically recorded timestamp'], 0),
  topic(7, 'From question to data project', 'Connect a project task with the evidence needed to complete it.', 'Define a question, collect suitable data, verify it and present an analysis that answers the question.', [
    ['Find the busiest day in the library', 'Group visits by day and compare counts', 'Daily totals answer the question.'],
    ['Compare the popularity of book categories', 'Group loans by category and compare counts', 'The loan category is relevant to this question.'],
  ], 'What should determine the analysis?', ['The project question', 'The chart colour', 'The file name'], 0),
];

const books = [
  ['Physics', physics, 'leph1', [
    'Electric Charges and Fields', 'Electrostatic Potential and Capacitance', 'Current Electricity',
    'Moving Charges and Magnetism', 'Magnetism and Matter', 'Electromagnetic Induction',
    'Alternating Current', 'Electromagnetic Waves', 'Ray Optics and Optical Instruments',
    'Wave Optics', 'Dual Nature of Radiation and Matter', 'Atoms', 'Nuclei',
    'Semiconductor Electronics: Materials, Devices and Simple Circuits',
  ], { startsAt: 9, code: 'leph2' }],
  ['Chemistry', chemistry, 'lech1', [
    'Solutions', 'Electrochemistry', 'Chemical Kinetics', 'The d- and f-Block Elements',
    'Coordination Compounds', 'Haloalkanes and Haloarenes', 'Alcohols, Phenols and Ethers',
    'Aldehydes, Ketones and Carboxylic Acids', 'Amines', 'Biomolecules',
  ], { startsAt: 6, code: 'lech2' }],
  ['Biology', biology, 'lebo1', [
    'Sexual Reproduction in Flowering Plants', 'Human Reproduction', 'Reproductive Health',
    'Principles of Inheritance and Variation', 'Molecular Basis of Inheritance', 'Evolution',
    'Human Health and Disease', 'Microbes in Human Welfare', 'Biotechnology: Principles and Processes',
    'Biotechnology and its Applications', 'Organisms and Populations', 'Ecosystem',
    'Biodiversity and Conservation',
  ]],
  ['Mathematics', mathematics, 'lemh1', [
    'Relations and Functions', 'Inverse Trigonometric Functions', 'Matrices', 'Determinants',
    'Continuity and Differentiability', 'Application of Derivatives', 'Integrals',
    'Application of Integrals', 'Differential Equations', 'Vector Algebra', 'Three Dimensional Geometry',
    'Linear Programming', 'Probability',
  ], { startsAt: 7, code: 'lemh2' }],
  ['Computer Science', computerScience, 'lecs1', [
    'Exception Handling in Python', 'File Handling in Python', 'Stack', 'Queue', 'Sorting', 'Searching',
    'Understanding Data', 'Database Concepts', 'Structured Query Language (SQL)', 'Computer Networks',
    'Data Communication', 'Security Aspects', 'Project Based Learning',
  ]],
  ['Informatics Practices', informatics, 'leip1', [
    'Querying and SQL Functions', 'Data Handling using Pandas – I', 'Data Handling using Pandas – II',
    'Plotting Data using Matplotlib', 'Internet and Web', 'Societal Impacts', 'Project Based Learning',
  ]],
];

export const class12Labs = books.flatMap(([subject, topics, code, chapters, secondVolume]) =>
  topics.map(({ number, name, model, description }) => {
    const inSecondVolume = secondVolume && number >= secondVolume.startsAt;
    const chapterIndex = inSecondVolume ? number - secondVolume.startsAt + 1 : number;
    const bookCode = inSecondVolume ? secondVolume.code : code;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    const chapterName = chapters[number - 1];
    return {
      id: `class-12-${code}-${slug}`,
      name,
      subject,
      chapter: `Chapter ${number} · ${chapterName}`,
      grades: [12],
      source: `https://ncert.nic.in/textbook/pdf/${bookCode}${String(chapterIndex).padStart(2, '0')}.pdf`,
      description,
      topics: chapterName,
      model,
    };
  }),
);
