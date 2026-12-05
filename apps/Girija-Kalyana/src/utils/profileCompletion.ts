export interface ProfileSectionProgress {
  key: string;
  label: string;
  tabIndex: number;
  earnedPoints: number;
  maxPoints: number;
  percentage: number;
  completedCount: number;
  totalCount: number;
}

export interface MissingFieldChip {
  key: string;
  label: string;
  tabIndex: number;
  points: number;
  sectionKey: string;
}

export interface ProfileCompletionResult {
  percentage: number;
  completedWeight: number;
  totalWeight: number;
  sections: ProfileSectionProgress[];
  missingChips: MissingFieldChip[];
}

interface CompletionCriterion {
  key: string;
  label: string;
  points: number;
  check: (profile: any) => boolean;
}

interface CompletionCategory {
  key: string;
  label: string;
  tabIndex: number;
  maxPoints: number;
  criteria: CompletionCriterion[];
}

const PLACEHOLDER_VALUES = new Set([
  "select qualification",
  "select occupation",
  "n/a",
  "null",
  "undefined",
]);

const hasNonEmptyValue = (value: any): boolean => {
  if (value === undefined || value === null) return false;
  if (typeof value === "number") return !Number.isNaN(value);
  const str = String(value).trim();
  if (!str) return false;
  return !PLACEHOLDER_VALUES.has(str.toLowerCase());
};

const hasSiblingValue = (profile: any): boolean => {
  const siblingFields = [
    "brother_younger_unmarried",
    "brother_younger_married",
    "brother_elder_unmarried",
    "brother_elder_married",
    "sister_younger_unmarried",
    "sister_younger_married",
    "sister_elder_unmarried",
    "sister_elder_married",
  ];
  return siblingFields.some((field) => hasNonEmptyValue(profile?.[field]));
};

const hasParentsInfo = (profile: any): boolean => {
  if (Array.isArray(profile?.parents) && profile.parents.some((p: any) => hasNonEmptyValue(p?.name))) {
    return true;
  }
  return hasNonEmptyValue(profile?.parent_name) || hasNonEmptyValue(profile?.name_of_parent);
};

const getPhotoGalleryList = (profile: any): string[] => {
  const list = Array.isArray(profile?.images) ? profile.images.filter(hasNonEmptyValue) : [];
  if (hasNonEmptyValue(profile?.image) && !list.includes(profile.image)) {
    return [profile.image, ...list];
  }
  return list;
};

const COMPLETION_CATEGORIES: CompletionCategory[] = [
  {
    key: "photos",
    label: "Photos & Verification",
    tabIndex: 3,
    maxPoints: 20,
    criteria: [
      {
        key: "primary_photo",
        label: "Add Profile Photo",
        points: 10,
        check: (p) => getPhotoGalleryList(p).length >= 1,
      },
      {
        key: "extra_photos",
        label: "Add 2+ Gallery Photos",
        points: 5,
        check: (p) => getPhotoGalleryList(p).length >= 2,
      },
      {
        key: "photo_verified",
        label: "Verify Photo",
        points: 5,
        check: (p) => String(p?.image_verification || "").toLowerCase() === "active",
      },
    ],
  },
  {
    key: "personal",
    label: "Personal & Identity",
    tabIndex: 0,
    maxPoints: 20,
    criteria: [
      {
        key: "full_name",
        label: "Full Name",
        points: 3,
        check: (p) =>
          hasNonEmptyValue(p?.full_name) ||
          hasNonEmptyValue(p?.fullname) ||
          hasNonEmptyValue(p?.first_name),
      },
      {
        key: "date_of_birth",
        label: "Date of Birth",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.date_of_birth),
      },
      {
        key: "height",
        label: "Height",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.height),
      },
      {
        key: "marital_status",
        label: "Marital Status",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.marital_status),
      },
      {
        key: "mother_tounge",
        label: "Mother Tongue",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.mother_tounge) || hasNonEmptyValue(p?.mother_tongue),
      },
      {
        key: "location_city_state",
        label: "City / State",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.city) || hasNonEmptyValue(p?.state),
      },
      {
        key: "pincode",
        label: "Pincode",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.pincode),
      },
      {
        key: "address",
        label: "Residential Address",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.address),
      },
    ],
  },
  {
    key: "family_horoscope",
    label: "Family & Horoscope",
    tabIndex: 1,
    maxPoints: 20,
    criteria: [
      {
        key: "religion",
        label: "Religion",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.religion),
      },
      {
        key: "caste",
        label: "Caste",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.caste),
      },
      {
        key: "subcaste",
        label: "Subcaste",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.subcaste),
      },
      {
        key: "gotra",
        label: "Gotra",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.gotra),
      },
      {
        key: "rashi",
        label: "Rashi",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.rashi),
      },
      {
        key: "nakshatra",
        label: "Nakshatra",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.nakshatra),
      },
      {
        key: "parents",
        label: "Parents Details",
        points: 3,
        check: hasParentsInfo,
      },
      {
        key: "siblings",
        label: "Siblings Details",
        points: 2,
        check: hasSiblingValue,
      },
    ],
  },
  {
    key: "education_career",
    label: "Education & Career",
    tabIndex: 2,
    maxPoints: 15,
    criteria: [
      {
        key: "educational_qualification",
        label: "Qualification",
        points: 5,
        check: (p) => hasNonEmptyValue(p?.educational_qualification),
      },
      {
        key: "occupation",
        label: "Occupation",
        points: 4,
        check: (p) => hasNonEmptyValue(p?.occupation),
      },
      {
        key: "income_per_month",
        label: "Income",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.income_per_month),
      },
      {
        key: "occupation_country",
        label: "Work Country",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.occupation_country),
      },
    ],
  },
  {
    key: "preferences",
    label: "Partner Preferences",
    tabIndex: 5,
    maxPoints: 15,
    criteria: [
      {
        key: "age_preference",
        label: "Age Preference",
        points: 4,
        check: (p) =>
          hasNonEmptyValue(p?.from_age_preference) && hasNonEmptyValue(p?.to_age_preference),
      },
      {
        key: "height_preference",
        label: "Height Preference",
        points: 3,
        check: (p) =>
          hasNonEmptyValue(p?.from_height_preference) && hasNonEmptyValue(p?.to_height_preference),
      },
      {
        key: "caste_preference",
        label: "Caste Preference",
        points: 3,
        check: (p) => hasNonEmptyValue(p?.caste_preference),
      },
      {
        key: "education_preference",
        label: "Education Preference",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.education_preference),
      },
      {
        key: "maritalstatus_preference",
        label: "Marital Preference",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.maritalstatus_preference),
      },
      {
        key: "country_preference",
        label: "Country Preference",
        points: 1,
        check: (p) => hasNonEmptyValue(p?.occupation_country_preference),
      },
    ],
  },
  {
    key: "lifestyle_bio",
    label: "Lifestyle & Bio",
    tabIndex: 4,
    maxPoints: 10,
    criteria: [
      {
        key: "diet",
        label: "Diet",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.diet),
      },
      {
        key: "smoke",
        label: "Smoking Habit",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.smoke),
      },
      {
        key: "drink",
        label: "Drinking Habit",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.drink),
      },
      {
        key: "bloodgroup",
        label: "Blood Group",
        points: 2,
        check: (p) => hasNonEmptyValue(p?.bloodgroup),
      },
      {
        key: "body_skin",
        label: "Body & Skin Type",
        points: 1,
        check: (p) => hasNonEmptyValue(p?.body_type) || hasNonEmptyValue(p?.skin_type),
      },
      {
        key: "sunsign_bio",
        label: "Sun Sign / Bio",
        points: 1,
        check: (p) => hasNonEmptyValue(p?.sunsign) || hasNonEmptyValue(p?.any_other_info),
      },
    ],
  },
];

export const TOTAL_COMPLETION_WEIGHT = COMPLETION_CATEGORIES.reduce(
  (sum, cat) => sum + cat.maxPoints,
  0
);

export const computeProfileCompletion = (profile?: any): ProfileCompletionResult => {
  const safeProfile = profile && typeof profile === "object" ? profile : {};
  const sections: ProfileSectionProgress[] = [];
  const missingChips: MissingFieldChip[] = [];

  let completedWeight = 0;

  for (const category of COMPLETION_CATEGORIES) {
    let earnedPoints = 0;
    let completedCount = 0;

    for (const criterion of category.criteria) {
      if (criterion.check(safeProfile)) {
        earnedPoints += criterion.points;
        completedCount += 1;
      } else {
        missingChips.push({
          key: criterion.key,
          label: criterion.label,
          tabIndex: category.tabIndex,
          points: criterion.points,
          sectionKey: category.key,
        });
      }
    }

    completedWeight += earnedPoints;
    sections.push({
      key: category.key,
      label: category.label,
      tabIndex: category.tabIndex,
      earnedPoints,
      maxPoints: category.maxPoints,
      percentage: Math.round((earnedPoints / category.maxPoints) * 100),
      completedCount,
      totalCount: category.criteria.length,
    });
  }

  // Surface highest-impact missing items first
  missingChips.sort((a, b) => b.points - a.points);

  const percentage = Math.min(
    100,
    Math.max(0, Math.round((completedWeight / TOTAL_COMPLETION_WEIGHT) * 100))
  );

  return {
    percentage,
    completedWeight,
    totalWeight: TOTAL_COMPLETION_WEIGHT,
    sections,
    missingChips,
  };
};
