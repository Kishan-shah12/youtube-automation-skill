import { createHash } from "node:crypto";

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value && typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = canonicalize(value[key]);
    }
    return sorted;
  }
  return value;
}

export function hashArtifactBundle(artifactsByKey) {
  const serialized = JSON.stringify(canonicalize(artifactsByKey));
  return createHash("sha256").update(serialized).digest("hex");
}

export function selectConsumedArtifacts(artifacts, consumeKeys = []) {
  const subset = {};
  for (const key of consumeKeys) {
    subset[key] = artifacts[key] ?? null;
  }
  return subset;
}

export function createApprovalRecord({
  stepId,
  decision,
  artifactHash,
  reviewer,
  notes = "",
  timestamp = new Date().toISOString(),
}) {
  if (decision !== "approved" && decision !== "rejected") {
    throw new Error(`Invalid approval decision '${decision}'. Expected 'approved' or 'rejected'.`);
  }
  if (!reviewer || typeof reviewer !== "string" || !reviewer.trim()) {
    throw new Error("Approval requires a non-empty reviewer identifier.");
  }
  if (!artifactHash || typeof artifactHash !== "string") {
    throw new Error("Approval requires a valid artifact_hash.");
  }

  return {
    step_id: stepId,
    status: decision,
    approved: decision === "approved",
    artifact_hash: artifactHash,
    reviewer: reviewer.trim(),
    decided_at: timestamp,
    notes: notes ?? "",
  };
}

export function verifyGateApproval(approvalRecord, currentHash, expectedStepId = null) {
  if (!approvalRecord || approvalRecord.status === "pending") {
    return { ok: false, reason: "PENDING_APPROVAL" };
  }
  if (expectedStepId && approvalRecord.step_id && approvalRecord.step_id !== expectedStepId) {
    return { ok: false, reason: "APPROVAL_STEP_MISMATCH" };
  }
  if (approvalRecord.status === "rejected" || !approvalRecord.approved) {
    return { ok: false, reason: "APPROVAL_REJECTED" };
  }
  if (approvalRecord.artifact_hash !== currentHash) {
    return { ok: false, reason: "APPROVAL_INVALIDATED_ARTIFACT_CHANGED" };
  }
  return { ok: true, reason: "APPROVED" };
}
