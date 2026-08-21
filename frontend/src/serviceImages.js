// Direct frontend asset imports for Clinical Service images.
//
// IMPORTANT (per project requirement): Clinical Service images are never
// fetched through the backend API. They are bundled frontend assets and are
// rendered by the browser directly via <img src="..." />. The backend/API
// continues to supply text data only (name, description, symptoms,
// benefits, order, status, etc.).
//
// Mapping is keyed by the service's `name` field coming from the API (or the
// sample/fallback data), so it keeps working whether the service was created
// by the admin panel or is one of the built-in sample services below.
import skinAllergy from "./assets/home/Skin & Allergy Care.png";
import digestiveWellness from "./assets/home/Digestive Wellness.png";
import headacheMigraine from "./assets/home/Headache & Migraine Support.png";
import diabetesWellness from "./assets/home/Diabetes Wellness Support.png";
import bloodPressureWellness from "./assets/home/Blood Pressure Wellness.png";
import painJointWellness from "./assets/home/Pain & Joint Wellness.png";
import fatigueWeakness from "./assets/home/Fatigue & General Weakness.png";
import generalWellness from "./assets/home/General Wellness.png";

// Local fallback used any time a service has no matching/working image, so
// the UI never shows a broken-image icon and never issues another network
// request just to recover.
export const fallbackServiceImage = generalWellness;

// Exact-name -> local asset map for the 8 built-in Clinical Services.
export const serviceImageMap = {
  "Skin & Allergy Care": skinAllergy,
  "Digestive Wellness": digestiveWellness,
  "Headache & Migraine Support": headacheMigraine,
  "Diabetes Wellness Support": diabetesWellness,
  "Blood Pressure Wellness": bloodPressureWellness,
  "Pain & Joint Wellness": painJointWellness,
  "Fatigue & General Weakness": fatigueWeakness,
  "General Wellness": generalWellness
};

// Paths that point at the backend's own image-serving API (GridFS-backed
// uploads, e.g. "/api/files/652f..."). Clinical Service images must NOT be
// rendered from these — see project requirement above — even though the
// admin "Service Image" upload field still works fine for other purposes.
function isBackendApiImagePath(value) {
  return /^\/?api\/files\//i.test(value) || /\/api\/files\//i.test(value);
}

/**
 * Resolves the direct image URL/asset to render for a given service.
 *
 * Priority:
 *  1. A locally bundled asset matched by the service's name (the 8 built-in
 *     Clinical Services). This is the primary path and never touches the
 *     network beyond the browser's normal static asset request.
 *  2. An explicit imageUrl/image on the service object, ONLY if it's a true
 *     direct URL/path — an absolute http(s) URL, a data URI, or a
 *     root-relative "/assets/..." style path — and NOT a backend
 *     "/api/files/..." image-serving endpoint.
 *  3. The local fallback image.
 *
 * This never triggers an extra API request on its own — it only returns a
 * value for <img src>. The browser performs the actual image fetch directly,
 * exactly like a normal <img> tag would.
 */
export function resolveServiceImage(service) {
  const byName = serviceImageMap[service?.name];
  if (byName) return byName;

  const direct = service?.imageUrl || service?.image;
  if (
    direct &&
    !isBackendApiImagePath(direct) &&
    (/^https?:\/\//i.test(direct) || direct.startsWith("/") || direct.startsWith("data:"))
  ) {
    return direct;
  }

  return fallbackServiceImage;
}
