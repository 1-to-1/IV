
/*
 * CRIO AEIOU Determinant Registry
 * Specification: v0.4
 *
 * 00 = Initialization
 * 01-09 = Shared determinant factors
 * A = Atomicity
 * E = Efficiency
 * I = Integration
 * O = Orbital
 * U = Understanding
 *
 * This registry defines classifications and operations.
 * It does not independently certify evidence or measurements.
 */

export const CRIO_SCHEMA_VERSION = "0.4";

export const INITIALIZATION_REQUIREMENTS = Object.freeze([
  "rootIdentifier",
  "schemaVersion",
  "invariantRegistry",
  "metricDefinitions"
]);

export const DETERMINANTS = Object.freeze({
  "01": {
    name: "Epistemology",
    domain: "Knowledge classification and articulated qualification"
  },
  "02": {
    name: "Management Science",
    domain: "Management functions and operational organization"
  },
  "03": {
    name: "Semantic Linguistics",
    domain: "Interpretive consistency, semiotics, terminological precision"
  },
  "04": {
    name: "Documentary Information Science",
    domain: "Provenance, versioning, preservation, retrieval"
  },
  "05": {
    name: "Metrology",
    domain: "Measurement, calibration, accuracy, precision, uncertainty"
  },
  "06": {
    name: "Chronology and Chronometry",
    domain: "Ordering, temporal measurement, synchronization, intelligibility"
  },
  "07": {
    name: "Functional Independence",
    domain: "Operational systems engineering and sociolinguistic determination"
  },
  "08": {
    name: "Relational Systems Science",
    domain: "Mathematics, interdependency, hierarchy, structural delta"
  },
  "09": {
    name: "Continuity and Equilibrium",
    domain: "Consistency, alphanumeric momentum, amplitude, epistemic calibration"
  }
});

export const AEIOU = Object.freeze({
  A: {
    name: "Atomicity",
    operations: [
      "Object identification; parent references; recursive depth",
      "Schema validation; parent-child relationships; hierarchy-cycle detection",
      "Invariant identification and preservation evaluation",
      "Measurement methods; observed values; uncertainty; evidence",
      "Recursive descent through subordinate objects",
      "Parent-child comparison; structural and semantic drift",
      "Coverage; homogeneity; invariant preservation; recursive drift",
      "Validation records; unresolved discrepancies; final validation status",
      "Original and transformed representations; validation history; retrieval references"
    ]
  },

  E: {
    name: "Efficiency",
    operations: [
      "Epistemic qualification of knowledge units",
      "Management of documentary and organizational functions",
      "Terminological invariance",
      "Documentary provenance and information-science controls",
      "Metrological measurement and calibration",
      "Chronometric continuity",
      "Recursive systems engineering and functional independence",
      "Hierarchical dependency preservation",
      "Aggregate homogeneity and drift assessment"
    ]
  },

  I: {
    name: "Integration",
    operations: [
      "Volumetric semantic fidelity and pragmatic validity",
      "Terminological precision",
      "Contextual pragmatics and continuity",
      "Syntactic correspondence",
      "Referential integrity and orbital reference semantics",
      "Interpretive hermeneutic consistency",
      "Representational information-science fidelity",
      "Inferential validity and determinant alphanumeric logic",
      "Documentary traceability of interpretation"
    ]
  },

  O: {
    name: "Orbital",
    operations: [
      "Component identity and reference position",
      "Compatible relational correspondence",
      "Interface compatibility and exchange requirements",
      "Semantic interoperability",
      "Documentary coupling and provenance relationships",
      "Temporal synchronization",
      "Intercomponent dependency calibration",
      "Epistemic qualification of exchanged knowledge",
      "System-wide coupling equilibrium"
    ]
  },

  U: {
    name: "Understanding",
    operations: [
      "Identifiable-unit coverage and atomic identification",
      "Constituent identification and subunit resolution",
      "Discrete differentiation and unit colorization",
      "State-change measurement; delta magnitude; invariant preservation; recursive consistency",
      "Participation relative to volumetric capacity; participation-density calibration",
      "Distributional diversity and participation entropy",
      "Relational connectivity number and relationship structure",
      "Modular independence and independently operable functions",
      "Measurement conformity; equilibrium payload; epistemic calibration; articulated arrangement accuracy"
    ]
  }
});

export const TERMINAL_ORDER = Object.freeze(
  Object.keys(AEIOU)
);

export const CRIO_QUALIFICATION_DIMENSIONS = Object.freeze([
  "continuity",
  "temporal",
  "structural",
  "epistemic"
]);

export const EVALUATION_STATES = Object.freeze([
  "PASS",
  "FAIL",
  "INDETERMINATE",
  "NOT_EVALUATED"
]);

export const DETERMINANT_QUALIFICATION_MAP = Object.freeze({
  continuity: ["01", "04", "06", "09"],
  temporal: ["05", "06", "08", "09"],
  structural: ["02", "07", "08"],
  epistemic: ["01", "03", "04", "05", "09"]
});

/*
 * Initialization 00
 *
 * A root identifier must be supplied by the caller.
 * No identifier is silently invented.
 */
export function initializeCRIO({
  rootIdentifier,
  schemaVersion = CRIO_SCHEMA_VERSION,
  invariantRegistry,
  metricDefinitions
}) {
  const missing = [];

  if (!rootIdentifier) missing.push("rootIdentifier");
  if (!schemaVersion) missing.push("schemaVersion");
  if (!invariantRegistry) missing.push("invariantRegistry");
  if (!metricDefinitions) missing.push("metricDefinitions");

  if (missing.length) {
    throw new Error(
      `CRIO initialization incomplete: ${missing.join(", ")}`
    );
  }

  return Object.freeze({
    initialization: "00",
    rootIdentifier,
    schemaVersion,
    invariantRegistry,
    metricDefinitions,
    determinantRegistry: DETERMINANTS,
    subsystemRegistry: AEIOU,
    qualificationDimensions: CRIO_QUALIFICATION_DIMENSIONS,
    initializedAt: new Date().toISOString()
  });
}

/*
 * Retrieve a subsystem operation by its AEIOU letter
 * and determinant position (01-09).
 */
export function getSubsystemOperation(letter, factor) {
  const subsystem = AEIOU[letter];

  if (!subsystem) {
    throw new Error(`Unknown AEIOU subsystem: ${letter}`);
  }

  const index = Number(factor) - 1;

  if (!Number.isInteger(index) || index < 0 || index > 8) {
    throw new Error(`Invalid determinant factor: ${factor}`);
  }

  return {
    subsystem: letter,
    subsystemName: subsystem.name,
    determinant: String(factor).padStart(2, "0"),
    determinantName: DETERMINANTS[
      String(factor).padStart(2, "0")
    ].name,
    operation: subsystem.operations[index]
  };
}

/*
 * Validate registry completeness.
 * This checks structural completeness only.
 * It does not evaluate operational performance.
 */
export function validateCRIORegistry() {
  const errors = [];

  for (const [factor, definition] of Object.entries(DETERMINANTS)) {
    if (!definition.name || !definition.domain) {
      errors.push(`Determinant ${factor} is incomplete.`);
    }
  }

  for (const [letter, subsystem] of Object.entries(AEIOU)) {
    if (subsystem.operations.length !== 9) {
      errors.push(
        `${letter} must contain exactly nine determinant operations.`
      );
    }
  }

  for (const dimension of CRIO_QUALIFICATION_DIMENSIONS) {
    const factors = DETERMINANT_QUALIFICATION_MAP[dimension];

    if (!factors || factors.length === 0) {
      errors.push(
        `Qualification dimension ${dimension} has no determinant mapping.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
      }
