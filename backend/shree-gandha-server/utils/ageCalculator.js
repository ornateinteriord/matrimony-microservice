/**
 * Parse a date_of_birth value safely without UTC off-by-one shifts and return
 * the user's current integer age as of today, or null if unavailable/invalid.
 */
const calculateAge = (dob) => {
  if (!dob) return null;

  let birthYear;
  let birthMonth;
  let birthDay;

  if (dob instanceof Date) {
    if (Number.isNaN(dob.getTime())) return null;
    birthYear = dob.getFullYear();
    birthMonth = dob.getMonth() + 1;
    birthDay = dob.getDate();
  } else {
    const raw = String(dob).trim();
    if (!raw) return null;

    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
    const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);

    if (isoMatch) {
      birthYear = parseInt(isoMatch[1], 10);
      birthMonth = parseInt(isoMatch[2], 10);
      birthDay = parseInt(isoMatch[3], 10);
    } else if (dmyMatch) {
      const first = parseInt(dmyMatch[1], 10);
      const second = parseInt(dmyMatch[2], 10);
      birthYear = parseInt(dmyMatch[3], 10);
      if (second <= 12) {
        birthDay = first;
        birthMonth = second;
      } else {
        birthMonth = first;
        birthDay = second;
      }
    } else {
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) return null;
      birthYear = parsed.getFullYear();
      birthMonth = parsed.getMonth() + 1;
      birthDay = parsed.getDate();
    }
  }

  if (
    !birthYear ||
    !birthMonth ||
    !birthDay ||
    birthMonth < 1 ||
    birthMonth > 12 ||
    birthDay < 1 ||
    birthDay > 31
  ) {
    return null;
  }

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  let age = currentYear - birthYear;
  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    age -= 1;
  }

  if (age < 1 || age > 120) return null;
  return age;
};

/**
 * Return a plain object with `age` dynamically calculated from `date_of_birth`
 * whenever `date_of_birth` is valid, falling back to the stored `age`.
 */
const withDynamicAge = (record) => {
  if (!record) return record;
  const plain = typeof record.toObject === "function" ? record.toObject() : { ...record };
  const computed = calculateAge(plain.date_of_birth);
  if (computed !== null) {
    plain.age = computed;
  }
  return plain;
};

const withDynamicAgeList = (records) => {
  if (!Array.isArray(records)) return records;
  return records.map(withDynamicAge);
};

/**
 * Build a MongoDB aggregation expression that computes live age from
 * `$date_of_birth` (supporting ISO YYYY-MM-DD* and DD/MM/YYYY / DD-MM-YYYY),
 * falling back to `$age` when `date_of_birth` cannot be parsed.
 */
const buildEffectiveAgeExpr = () => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  const trimmedDob = { $trim: { input: { $ifNull: ["$date_of_birth", ""] } } };
  const parsedDob = {
    $ifNull: [
      {
        $dateFromString: {
          dateString: { $substrCP: [trimmedDob, 0, 10] },
          format: "%Y-%m-%d",
          onError: null,
          onNull: null,
        },
      },
      {
        $ifNull: [
          {
            $dateFromString: {
              dateString: trimmedDob,
              format: "%d/%m/%Y",
              onError: null,
              onNull: null,
            },
          },
          {
            $ifNull: [
              {
                $dateFromString: {
                  dateString: trimmedDob,
                  format: "%d-%m-%Y",
                  onError: null,
                  onNull: null,
                },
              },
              {
                $dateFromString: {
                  dateString: trimmedDob,
                  onError: null,
                  onNull: null,
                },
              },
            ],
          },
        ],
      },
    ],
  };

  return {
    $let: {
      vars: { dobDate: parsedDob },
      in: {
        $cond: [
          { $ne: ["$$dobDate", null] },
          {
            $let: {
              vars: {
                yearDiff: { $subtract: [currentYear, { $year: "$$dobDate" }] },
                dobMonth: { $month: "$$dobDate" },
                dobDay: { $dayOfMonth: "$$dobDate" },
              },
              in: {
                $cond: [
                  {
                    $or: [
                      { $lt: [currentMonth, "$$dobMonth"] },
                      {
                        $and: [
                          { $eq: [currentMonth, "$$dobMonth"] },
                          { $lt: [currentDay, "$$dobDay"] },
                        ],
                      },
                    ],
                  },
                  { $subtract: ["$$yearDiff", 1] },
                  "$$yearDiff",
                ],
              },
            },
          },
          "$age",
        ],
      },
    },
  };
};

module.exports = {
  calculateAge,
  withDynamicAge,
  withDynamicAgeList,
  buildEffectiveAgeExpr,
};
