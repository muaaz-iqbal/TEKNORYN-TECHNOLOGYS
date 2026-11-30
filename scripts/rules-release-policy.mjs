/** Fail closed rather than silently replace rules for unrelated live collections. */
function normalize(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\s/g, "");
}
export function assertKnownRulesSource(source, intendedRules) {
  if (source === null) return; // No prior cloud.firestore release.
  if (
    !Array.isArray(source?.files) ||
    source.files.length !== 1 ||
    typeof source.files[0]?.content !== "string"
  )
    throw new Error("Unrecognized existing rules source");
  const baseline =
    "rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } } }";
  const current = normalize(source.files[0].content);
  if (current !== normalize(baseline) && current !== normalize(intendedRules))
    throw new Error("Existing rules need independent owner review");
}
