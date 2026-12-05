import type { DiscoveryFilters } from "../store";
import { entitiesMatch } from "./entityNormalizer";

export interface CompatibilityResult {
  score: number;
  matchReasons: string[];
  isVerified: boolean;
  isRecentlyActive: boolean;
  ageLabel: string;
  heightLabel: string;
  age: number | null;
  heightCm: number | null;
}

const RECENTLY_ACTIVE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const calculatePureAge = (dob: any): number | null => {
  if (!dob) return null;

  let year: number;
  let month: number;
  let day: number;

  if (dob instanceof Date) {
    if (Number.isNaN(dob.getTime())) return null;
    year = dob.getFullYear();
    month = dob.getMonth() + 1;
    day = dob.getDate();
  } else {
    const raw = String(dob).trim();
    if (!raw) return null;

    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
    const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);

    if (isoMatch) {
      year = parseInt(isoMatch[1], 10);
      month = parseInt(isoMatch[2], 10);
      day = parseInt(isoMatch[3], 10);
    } else if (dmyMatch) {
      const first = parseInt(dmyMatch[1], 10);
      const second = parseInt(dmyMatch[2], 10);
      year = parseInt(dmyMatch[3], 10);
      if (second <= 12) {
        day = first;
        month = second;
      } else {
        month = first;
        day = second;
      }
    } else {
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) return null;
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
    }
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const m = today.getMonth() + 1 - month;
  if (m < 0 || (m === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age >= 1 && age <= 120 ? age : null;
};

export const parseHeightCm = (heightValue: any): number | null => {
  if (heightValue === undefined || heightValue === null) return null;
  if (typeof heightValue === "number" && Number.isFinite(heightValue)) {
    if (heightValue >= 100 && heightValue <= 250) return Math.round(heightValue);
    if (heightValue >= 1 && heightValue <= 2.5) return Math.round(heightValue * 100);
    return null;
  }

  const raw = String(heightValue).trim();
  if (!raw) return null;

  const cmMatch = /(\d{2,3}(?:\.\d+)?)\s*cm/i.exec(raw);
  if (cmMatch) {
    const val = Math.round(parseFloat(cmMatch[1]));
    return val >= 100 && val <= 250 ? val : null;
  }

  const metersMatch = /^(\d(?:\.\d{1,2})?)\s*m(?:eters?)?$/i.exec(raw);
  if (metersMatch) {
    const val = Math.round(parseFloat(metersMatch[1]) * 100);
    return val >= 100 && val <= 250 ? val : null;
  }

  const ftInMatch = /(\d)\s*(?:['′]|ft\.?|feet)\s*(\d{1,2})?\s*(?:["″]|in\.?|inches)?/i.exec(raw);
  if (ftInMatch) {
    const feet = parseInt(ftInMatch[1], 10);
    const inches = ftInMatch[2] ? parseInt(ftInMatch[2], 10) : 0;
    if (feet >= 3 && feet <= 8 && inches >= 0 && inches <= 11) {
      return Math.round((feet * 12 + inches) * 2.54);
    }
  }

  const dottedFtMatch = /^([3-7])\.(\d{1,2})$/.exec(raw);
  if (dottedFtMatch) {
    const feet = parseInt(dottedFtMatch[1], 10);
    const inches = parseInt(dottedFtMatch[2], 10);
    if (inches >= 0 && inches <= 11) {
      return Math.round((feet * 12 + inches) * 2.54);
    }
  }

  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric >= 100 && numeric <= 250) {
    return Math.round(numeric);
  }

  return null;
};

export const formatHeightLabel = (heightValue: any): string => {
  const raw = String(heightValue ?? "").trim();
  if (!raw) return "Height N/A";

  const cm = parseHeightCm(raw);
  if (cm) return `${cm} cm`;

  return raw;
};

export const resolveCandidateAge = (profile: any): number | null => {
  const computed = calculatePureAge(profile?.date_of_birth);
  if (computed !== null) return computed;
  const numericAge = Number(profile?.age);
  return Number.isFinite(numericAge) && numericAge >= 1 && numericAge <= 120
    ? Math.round(numericAge)
    : null;
};

const normalizeText = (val: any): string => String(val || "").trim().toLowerCase();

const isWildcardPref = (pref: string): boolean =>
  !pref || pref.includes("any") || pref === "select qualification" || pref === "all";

const isRecentlyActiveProfile = (candidate: any, nowMs: number): boolean => {
  const rawTimestamp =
    candidate?.last_loggedin || candidate?.user_details?.last_loggedin || candidate?.updatedAt;
  if (!rawTimestamp) return false;
  const parsed = new Date(rawTimestamp).getTime();
  if (Number.isNaN(parsed)) return false;
  const delta = nowMs - parsed;
  return delta >= -60_000 && delta <= RECENTLY_ACTIVE_WINDOW_MS;
};

const parsePositiveAge = (val: any): number | null => {
  if (val === undefined || val === null || String(val).trim() === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
};

export const computeCompatibility = (
  viewerProfile?: any,
  candidateProfile?: any,
  nowMs: number = Date.now()
): CompatibilityResult => {
  const viewer = viewerProfile && typeof viewerProfile === "object" ? viewerProfile : {};
  const candidate = candidateProfile && typeof candidateProfile === "object" ? candidateProfile : {};

  const age = resolveCandidateAge(candidate);
  const ageLabel = age !== null ? `${age} yrs` : "Age N/A";
  const heightCm = parseHeightCm(candidate.height);
  const heightLabel = formatHeightLabel(candidate.height);
  const isVerified = normalizeText(candidate.image_verification) === "active";
  const isRecentlyActive = isRecentlyActiveProfile(candidate, nowMs);

  let score = 0;
  const reasons: string[] = [];

  // 1. Age Preference Match (25 pts)
  const minAgePref = parsePositiveAge(viewer.from_age_preference);
  const maxAgePref = parsePositiveAge(viewer.to_age_preference);
  if (age !== null && (minAgePref !== null || maxAgePref !== null)) {
    const low =
      minAgePref !== null && maxAgePref !== null
        ? Math.min(minAgePref, maxAgePref)
        : (minAgePref ?? 18);
    const high =
      minAgePref !== null && maxAgePref !== null
        ? Math.max(minAgePref, maxAgePref)
        : (maxAgePref ?? 120);
    if (age >= low && age <= high) {
      score += 25;
      reasons.push("Matches age preference");
    } else if (age >= low - 2 && age <= high + 2) {
      score += 14;
    }
  } else {
    const viewerAge = resolveCandidateAge(viewer);
    if (age !== null && viewerAge !== null && Math.abs(viewerAge - age) <= 5) {
      score += 20;
    } else {
      score += 12;
    }
  }

  // 2. Caste / Subcaste Alignment (20 pts)
  const castePref = normalizeText(viewer.caste_preference);
  const candCaste = normalizeText(candidate.caste);
  const viewerCaste = normalizeText(viewer.caste);
  if (!isWildcardPref(castePref) && candCaste) {
    if (
      candCaste === castePref ||
      candCaste.includes(castePref) ||
      castePref.includes(candCaste) ||
      entitiesMatch(candCaste, castePref, "caste")
    ) {
      score += 20;
      reasons.push("Matches caste preference");
    } else {
      score += 8;
    }
  } else if (viewerCaste && candCaste && entitiesMatch(viewerCaste, candCaste, "caste")) {
    score += 20;
    if (candidate.subcaste && viewer.subcaste && entitiesMatch(candidate.subcaste, viewer.subcaste, "caste")) {
      reasons.push(`Same subcaste: ${candidate.subcaste}`);
    }
  } else if (candCaste) {
    score += 15;
  }

  // 3. Height Preference Match (15 pts)
  const minHeightCm = parseHeightCm(viewer.from_height_preference);
  const maxHeightCm = parseHeightCm(viewer.to_height_preference);
  if (heightCm !== null && (minHeightCm !== null || maxHeightCm !== null)) {
    const lowH =
      minHeightCm !== null && maxHeightCm !== null
        ? Math.min(minHeightCm, maxHeightCm)
        : (minHeightCm ?? 100);
    const highH =
      minHeightCm !== null && maxHeightCm !== null
        ? Math.max(minHeightCm, maxHeightCm)
        : (maxHeightCm ?? 250);
    if (heightCm >= lowH && heightCm <= highH) {
      score += 15;
      reasons.push("Height in range");
    } else if (heightCm >= lowH - 5 && heightCm <= highH + 5) {
      score += 9;
    }
  } else if (heightCm !== null) {
    score += 11;
  }

  // 4. Education Preference Match (15 pts)
  const eduPref = normalizeText(viewer.education_preference);
  const candEdu = normalizeText(candidate.educational_qualification);
  if (!isWildcardPref(eduPref) && candEdu) {
    if (
      candEdu === eduPref ||
      candEdu.includes(eduPref) ||
      eduPref.includes(candEdu) ||
      entitiesMatch(candEdu, eduPref, "education")
    ) {
      score += 15;
      reasons.push("Matches education pref");
    } else {
      score += 8;
    }
  } else if (candEdu) {
    score += 12;
  }

  // 5. Location / Country Match (10 pts)
  const candCity = normalizeText(candidate.city);
  const viewerCity = normalizeText(viewer.city);
  const candCountry = normalizeText(candidate.occupation_country || candidate.country);
  const countryPref = normalizeText(viewer.occupation_country_preference);
  if (viewerCity && candCity && entitiesMatch(viewerCity, candCity, "city")) {
    score += 10;
    reasons.push(`Based in ${candidate.city}`);
  } else if (!isWildcardPref(countryPref) && candCountry && entitiesMatch(candCountry, countryPref, "country")) {
    score += 9;
    reasons.push(`Works in ${candidate.occupation_country || candidate.country}`);
  } else if (normalizeText(viewer.state) && normalizeText(viewer.state) === normalizeText(candidate.state)) {
    score += 8;
    reasons.push(`From ${candidate.state}`);
  } else {
    score += 5;
  }

  // 6. Marital Status Match (10 pts)
  const maritalPref = normalizeText(viewer.maritalstatus_preference);
  const candMarital = normalizeText(candidate.marital_status);
  if (!isWildcardPref(maritalPref) && candMarital) {
    score += entitiesMatch(candMarital, maritalPref, "marital") ? 10 : 3;
  } else if (candMarital) {
    score += 8;
  }

  // 7. Lifestyle & Verification Bonus (5 pts)
  const viewerDiet = normalizeText(viewer.diet);
  const candDiet = normalizeText(candidate.diet);
  if (viewerDiet && candDiet && viewerDiet === candDiet) {
    score += 3;
    reasons.push(`Both ${candidate.diet}`);
  }
  if (isVerified) {
    score += 2;
    reasons.push("Photo Verified");
  }
  if (isRecentlyActive) {
    reasons.push("Active recently");
  }

  const clampedScore = Math.max(40, Math.min(99, Math.round(score)));

  // Return at most 3 unique, concise pills
  const uniqueReasons: string[] = [];
  for (const r of reasons) {
    const trimmed = r.trim();
    if (trimmed && !uniqueReasons.includes(trimmed)) {
      uniqueReasons.push(trimmed);
    }
    if (uniqueReasons.length >= 3) break;
  }

  return {
    score: clampedScore,
    matchReasons: uniqueReasons,
    isVerified,
    isRecentlyActive,
    ageLabel,
    heightLabel,
    age,
    heightCm,
  };
};

export const matchesDiscoveryFilters = (
  candidate: any,
  filters?: Partial<DiscoveryFilters> | null,
  shortlistedIds: string[] = []
): boolean => {
  if (!candidate) return false;
  const f = filters || {};

  const regNo = String(candidate.registration_no || candidate.ref_no || "").trim();

  if (f.shortlistedOnly) {
    if (!regNo || !shortlistedIds.includes(regNo)) return false;
  }

  if (f.verifiedOnly) {
    if (normalizeText(candidate.image_verification) !== "active") return false;
  }

  const age = resolveCandidateAge(candidate);
  const ageMin = f.ageMin ?? null;
  const ageMax = f.ageMax ?? null;
  if (ageMin !== null && (age === null || age < ageMin)) return false;
  if (ageMax !== null && (age === null || age > ageMax)) return false;

  const heightCm = parseHeightCm(candidate.height);
  const heightMin = f.heightMin ?? null;
  const heightMax = f.heightMax ?? null;
  if (heightMin !== null && (heightCm === null || heightCm < heightMin)) return false;
  if (heightMax !== null && (heightCm === null || heightCm > heightMax)) return false;

  const cityFilter = String(f.city || "").trim();
  if (cityFilter) {
    const targetCity = normalizeText(cityFilter);
    const candCity = normalizeText(candidate.city);
    const candState = normalizeText(candidate.state);
    const candWorkCity = normalizeText(candidate.work_city);
    const candCountry = normalizeText(candidate.occupation_country || candidate.work_country || candidate.country);
    if (
      !candCity.includes(targetCity) &&
      !candState.includes(targetCity) &&
      !candWorkCity.includes(targetCity) &&
      !entitiesMatch(candCity, cityFilter, "city") &&
      !entitiesMatch(candWorkCity, cityFilter, "city") &&
      !entitiesMatch(candCountry, cityFilter, "country")
    ) {
      return false;
    }
  }

  const nativeFilter = String(f.nativeLocation || "").trim();
  if (nativeFilter) {
    const targetNat = normalizeText(nativeFilter);
    const candCity = normalizeText(candidate.city);
    const candState = normalizeText(candidate.state);
    const candCountry = normalizeText(candidate.country);
    if (
      !candCity.includes(targetNat) &&
      !candState.includes(targetNat) &&
      !candCountry.includes(targetNat) &&
      !entitiesMatch(candCity, nativeFilter, "city") &&
      !entitiesMatch(candCountry, nativeFilter, "country")
    ) {
      return false;
    }
  }

  const workFilter = String(f.workLocation || "").trim();
  if (workFilter) {
    const targetWork = normalizeText(workFilter);
    const wCity = normalizeText(candidate.work_city || candidate.city);
    const wState = normalizeText(candidate.work_state || candidate.state);
    const wCountry = normalizeText(candidate.work_country || candidate.occupation_country || candidate.country);
    if (
      !wCity.includes(targetWork) &&
      !wState.includes(targetWork) &&
      !wCountry.includes(targetWork) &&
      !entitiesMatch(wCity, workFilter, "city") &&
      !entitiesMatch(wCountry, workFilter, "country")
    ) {
      return false;
    }
  }

  const workCountryFilter = String(f.workCountry || "").trim();
  if (workCountryFilter && !workCountryFilter.toLowerCase().includes("any")) {
    const targetWCountry = normalizeText(workCountryFilter);
    const candWCountry = normalizeText(
      candidate.work_country || candidate.occupation_country || candidate.country
    );
    if (
      !candWCountry.includes(targetWCountry) &&
      !entitiesMatch(candWCountry, workCountryFilter, "country")
    ) {
      return false;
    }
  }

  const casteFilterVal = String(f.caste || "").trim();
  if (casteFilterVal && !casteFilterVal.toLowerCase().includes("any")) {
    const targetCaste = normalizeText(casteFilterVal);
    const candCaste = normalizeText(candidate.caste);
    const candSubcaste = normalizeText(candidate.subcaste);
    if (
      !candCaste.includes(targetCaste) &&
      !candSubcaste.includes(targetCaste) &&
      !entitiesMatch(candCaste, casteFilterVal, "caste") &&
      !entitiesMatch(candSubcaste, casteFilterVal, "caste")
    ) {
      return false;
    }
  }

  const educationFilter = String(f.education || "").trim();
  if (educationFilter) {
    const targetEdu = normalizeText(educationFilter);
    if (
      !normalizeText(candidate.educational_qualification).includes(targetEdu) &&
      !entitiesMatch(candidate.educational_qualification, educationFilter, "education")
    ) {
      return false;
    }
  }

  const maritalFilter = String(f.maritalStatus || "").trim();
  if (maritalFilter) {
    const targetMarital = normalizeText(maritalFilter);
    if (
      !normalizeText(candidate.marital_status).includes(targetMarital) &&
      !entitiesMatch(candidate.marital_status, maritalFilter, "marital")
    ) {
      return false;
    }
  }

  const dietFilter = String(f.diet || "").trim();
  if (dietFilter) {
    const targetDiet = normalizeText(dietFilter);
    if (normalizeText(candidate.diet) !== targetDiet) return false;
  }

  return true;
};
