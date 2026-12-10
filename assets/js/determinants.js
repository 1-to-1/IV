
/* =========================================================
   CMG / CRIO DETERMINANT DEFINITIONS
   Epistemic evaluation and terminal correspondence.
   ========================================================= */

/* =========================================================
   TERMINAL ORDER
   ========================================================= */

export const terminalOrder = Object.freeze([
  "A",
  "E",
  "I",
  "O",
  "U"
]);

/* =========================================================
   TERMINAL DEFINITIONS
   ========================================================= */

export const determinantDefinitions = Object.freeze({
  A: {
    name: "Atomicity",
    detail:
      "Object identity, schema validation, invariant evaluation, and recursive preservation.",
    domain: "Identity and invariants",
    sequenceRole: "Establishes identifiable substrate units."
  },

  E: {
    name: "Efficiency",
    detail:
      "Measurement execution, operational qualification, temporal continuity, and drift assessment.",
    domain: "Measurement and temporal behavior",
    sequenceRole: "Establishes measurable operational behavior."
  },

  I: {
    name: "Integration",
    detail:
      "Semantic fidelity, contextual continuity, referential integrity, and traceability.",
    domain: "Correspondence and traceability",
    sequenceRole: "Establishes relationships between substrate components."
  },

  O: {
    name: "Orbital",
    detail:
      "Component position, relational correspondence, interface compatibility, and dependency calibration.",
    domain: "Spatial and relational structure",
    sequenceRole: "Establishes geometric and dependency correspondence."
  },

  U: {
    name: "Understanding",
    detail:
      "Unit coverage, discrete differentiation, participation distribution, and epistemic calibration.",
    domain: "Coverage and epistemic evaluation",
    sequenceRole: "Establishes evaluation coverage and interpretive support."
  }
});

/* =========================================================
   INDEPENDENT EVALUATION DIMENSIONS
   ========================================================= */

export const dimensionDefinitions = Object.freeze({
  continuity:
    "Connection integrity, sequence continuity, and preservation of required relationships.",

  temporal:
    "Temporal ordering, interval validity, timestamp provenance, and chronology.",

  structural:
    "Geometric containment, graph topology, component correspondence, and structural constraints.",

  epistemic:
    "Evidence identity, provenance, source traceability, and support for evaluation."
});

/* =========================================================
   EVALUATION STATUS ENUMERATION
   ========================================================= */

export const evaluationStatuses = Object.freeze([
  "PASS",
  "FAIL",
  "INDETERMINATE",
  "NOT_EVALUATED"
]);

export const terminalStatuses = Object.freeze([
  "IDENTIFIED",
  "CALIBRATED",
  "PROPAGATING",
  "SEQUENCE_COMPLETED",
  "EVALUATED",
  "PROPAGATION_ELIGIBLE",
  "RECONSTITUTED",
  "FAILED"
]);

/* =========================================================
   LIFECYCLE DEFINITIONS
   ========================================================= */

export const lifecycleDefinitions = Object.freeze({
  IDENTIFIED: {
    label: "Identified",
    description:
      "A substrate or terminal has been identified and assigned an inspectable identity.",
    next: ["CALIBRATED", "FAILED"]
  },

  CALIBRATED: {
    label: "Calibrated",
    description:
      "Required geometry and topology checks have been performed.",
    next: ["PROPAGATING", "FAILED"]
  },

  PROPAGATING: {
    label: "Propagating",
    description:
      "A deterministic terminal sequence is traversing its permitted substrate nodes.",
    next: ["SEQUENCE_COMPLETED", "FAILED"]
  },

  SEQUENCE_COMPLETED: {
    label: "Sequence completed",
    description:
      "The traversal has completed. Completion does not establish qualification.",
    next: ["EVALUATED", "FAILED"]
  },

  EVALUATED: {
    label: "Evaluated",
    description:
      "Independent evaluation dimensions have been assessed against recorded evidence.",
    next: ["PROPAGATION_ELIGIBLE", "FAILED"]
  },

  PROPAGATION_ELIGIBLE: {
    label: "Propagation eligible",
    description:
      "All mandatory evaluation dimensions have passed with evidence references.",
    next: ["RECONSTITUTED", "FAILED"]
  },

  RECONSTITUTED: {
    label: "Reconstituted",
    description:
      "A new state has been created while preserving its historical parent relationship.",
    next: []
  },

  FAILED: {
    label: "Failed",
    description:
      "A transition or validation requirement failed. The failure remains inspectable.",
    next: ["IDENTIFIED"]
  }
});

/* =========================================================
   EVALUATION REQUIREMENTS
   ========================================================= */

export const evaluationRequirements = Object.freeze({
  requiredDimensions: [
    "continuity",
    "temporal",
    "structural",
    "epistemic"
  ],

  qualifyingStatus: "PASS",

  requireEvidenceReference: true,

  allowEmptyEvidenceReference: false,

  allowVisualQualification: false,

  requireGeometryHistory: true,

  preserveFailedEvaluations: true
});

/* =========================================================
   DISTURBANCE DEFINITIONS
   ========================================================= */

export const disturbanceStatuses = Object.freeze([
  "OPEN",
  "UNDER_REVIEW",
  "RESOLVED",
  "UNRESOLVED",
  "REJECTED"
]);

export const magnitudeStatuses = Object.freeze([
  "MEASURED",
  "UNMEASURED",
  "ESTIMATED",
  "INDETERMINATE"
]);

export const attributionStatuses = Object.freeze([
  "ASSIGNED",
  "UNASSIGNED",
  "DISPUTED",
  "INDETERMINATE"
]);

/* =========================================================
   EVIDENCE CLASSIFICATION
   ========================================================= */

export const epistemicCategories = Object.freeze([
  "OBSERVATION",
  "MEASUREMENT",
  "EVIDENCE",
  "EVALUATION",
  "HYPOTHESIS",
  "CONCLUSION"
]);

export const epistemicDefinitions = Object.freeze({
  OBSERVATION:
    "A recorded occurrence or condition without an automatic claim of verification.",

  MEASUREMENT:
    "A quantified result associated with a method, unit, and measurement context.",

  EVIDENCE:
    "A traceable source or record submitted in support of an evaluation.",

  EVALUATION:
    "An assessment of evidence against an explicitly defined criterion.",

  HYPOTHESIS:
    "A proposed explanation that remains subject to testing.",

  CONCLUSION:
    "A finding supported by the documented evaluation process."
});

/* =========================================================
   TERMINAL LOOKUP
   ========================================================= */

export function getTerminalDefinition(letter) {
  if (!terminalOrder.includes(letter)) {
    throw new Error(`Unknown terminal: ${letter}.`);
  }

  return determinantDefinitions[letter];
}

/* =========================================================
   DIMENSION LOOKUP
   ========================================================= */

export function getDimensionDefinition(dimension) {
  if (!Object.prototype.hasOwnProperty.call(
    dimensionDefinitions,
    dimension
  )) {
    throw new Error(`Unknown evaluation dimension: ${dimension}.`);
  }

  return dimensionDefinitions[dimension];
}

/* =========================================================
   STATUS VALIDATION
   ========================================================= */

export function isValidEvaluationStatus(status) {
  return evaluationStatuses.includes(status);
}

export function isValidDisturbanceStatus(status) {
  return disturbanceStatuses.includes(status);
}

export function isValidMagnitudeStatus(status) {
  return magnitudeStatuses.includes(status);
}

export function isValidAttributionStatus(status) {
  return attributionStatuses.includes(status);
}

export function isValidEpistemicCategory(category) {
  return epistemicCategories.includes(category);
}

/* =========================================================
   EVIDENCE REFERENCE VALIDATION
   ========================================================= */

export function isValidEvidenceReference(reference) {
  return (
    typeof reference === "string" &&
    reference.trim().length > 0
  );
}

/* =========================================================
   EVALUATION VALIDATION
   ========================================================= */

export function validateEvaluation(evaluation) {
  const errors = [];
  const dimensions = evaluationRequirements.requiredDimensions;

  if (
    !evaluation ||
    typeof evaluation !== "object" ||
    Array.isArray(evaluation)
  ) {
    return {
      valid: false,
      eligible: false,
      errors: ["Evaluation object is missing or invalid."]
    };
  }

  dimensions.forEach(dimension => {
    const result = evaluation[dimension];

    if (!result || typeof result !== "object") {
      errors.push(`Missing evaluation dimension: ${dimension}.`);
      return;
    }

    if (!isValidEvaluationStatus(result.status)) {
      errors.push(`Invalid status for ${dimension}.`);
      return;
    }

    if (
      result.status === evaluationRequirements.qualifyingStatus &&
      !isValidEvidenceReference(result.reference)
    ) {
      errors.push(
        `PASS requires an evidence reference for ${dimension}.`
      );
    }
  });

  const eligible =
    errors.length === 0 &&
    dimensions.every(dimension => {
      const result = evaluation[dimension];

      return (
        result.status === evaluationRequirements.qualifyingStatus &&
        isValidEvidenceReference(result.reference)
      );
    });

  return {
    valid: errors.length === 0,
    eligible,
    errors
  };
}

/* =========================================================
   TERMINAL MAP VALIDATION
   ========================================================= */

export function validateTerminalDefinitions() {
  const errors = [];

  terminalOrder.forEach(letter => {
    if (!determinantDefinitions[letter]) {
      errors.push(`Missing determinant definition: ${letter}.`);
      return;
    }

    const definition = determinantDefinitions[letter];

    if (
      typeof definition.name !== "string" ||
      definition.name.trim() === ""
    ) {
      errors.push(`Missing terminal name: ${letter}.`);
    }

    if (
      typeof definition.detail !== "string" ||
      definition.detail.trim() === ""
    ) {
      errors.push(`Missing terminal detail: ${letter}.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    terminalCount: terminalOrder.length
  };
}

/* =========================================================
   DETERMINANT INTEGRITY SUMMARY
   ========================================================= */

export function validateDeterminants() {
  const terminalValidation = validateTerminalDefinitions();

  const dimensions = Object.keys(dimensionDefinitions);

  const dimensionErrors =
    dimensions.length !==
    evaluationRequirements.requiredDimensions.length
      ? ["Evaluation dimension count does not match requirements."]
      : [];

  const errors = [
    ...terminalValidation.errors,
    ...dimensionErrors
  ];

  return {
    valid: errors.length === 0,
    errors,

    terminals: terminalOrder.length,
    dimensions: dimensions.length,

    statuses: [...evaluationStatuses],

    requirements: {
      ...evaluationRequirements,
      requiredDimensions: [
        ...evaluationRequirements.requiredDimensions
      ]
    }
  };
}
