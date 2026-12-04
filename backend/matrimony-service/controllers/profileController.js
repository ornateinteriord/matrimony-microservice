const Profile = require("../models/profile");
const { getCasteFilter } = require("../utils/casteFilter");
const UserModel = require("../models/user");
const TransactionModel = require("../models/Transactions/OnlineTransaction");
const { blurAndGetURL } = require("../utils/ImageBlur");
const { processUserImages } = require("../utils/SecureImageHandler");
const BlurredImages = require("../models/blurredImages");
const { getPaginationParams } = require("../utils/pagination");
const { getActiveMessage, getDeactiveMessage, getImageVerifiedMessage } = require("../utils/EmailMessages");
const { sendMail } = require("../utils/EmailService");
const { creditPromoterOnAdminAction } = require("./payment.controller");
const { handleControllerError } = require("../utils/errorHandler");
const { calculateAge, withDynamicAge, buildEffectiveAgeExpr } = require("../utils/ageCalculator");
const {
  NON_EMPTY_IMAGE_FILTER,
  hasNonEmptyImageUrl,
  formatDisplayName,
  createAdminNotification,
  notifyUserUpgraded,
  notifyImageVerificationPending,
  notifyImageVerificationCompleted,
} = require("../utils/notificationHelper");

const escapeRegex = (str) => String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get profile by registration number
const getProfileByRegistrationNo = async (req, res) => {
  try {
    const { registration_no } = req.params;

    const user = await UserModel.findOne({
      $or: [{ registration_no }, { ref_no: registration_no }]
    })
      .select({ password: 0, __v: 0 })
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found with the given registration number",
      });
    }

    const regNo = user.registration_no || user.ref_no || registration_no;
    const profileObj = {
      ...user,
      registration_no: regNo,
      ref_no: regNo,
      type_of_user: user.type_of_user || user.user_role || "FreeUser",
      user_role: user.user_role || user.type_of_user || "FreeUser",
    };

    if (!profileObj.full_name) {
      const calculatedFullName = `${profileObj.first_name || ""} ${profileObj.last_name || ""}`.trim();
      profileObj.full_name = calculatedFullName;
      profileObj.fullname = calculatedFullName;
    }
    if (!profileObj.mobile_numbers || profileObj.mobile_numbers.length === 0) {
      if (profileObj.mobile_no) {
        profileObj.mobile_numbers = [profileObj.mobile_no];
      }
    }

    res.status(200).json({
      success: true,
      data: withDynamicAge(profileObj),
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to get profile");
  }
};

const DeleteImage = async (req, res) => {
  try {
    const { registration_no } = req.params;
    if (!registration_no) {
      return res.status(404).json({
        success: false,
        message: "Registration number is required",
      });
    }

    const filter = {
      $or: [{ registration_no }, { ref_no: registration_no }]
    };
    const profile = await UserModel.findOne(filter);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    if (!profile.image || profile.image === "") {
      return res.status(400).json({
        success: false,
        message: "No image found to delete for this profile",
      });
    }

    profile.image = "";
    profile.image_verification = "pending"; // Reset image verification status
    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to delete image");
  }
};

const updateProfile = async (req, res) => {
  try {
    const { registration_no } = req.params;
    const {
      _id,
      image,
      status,
      isProfileUpdate,
      registration_no: _ignoredRegNo,
      ref_no: _ignoredRefNo,
      user_id: _ignoredUserId,
      ...others
    } = req.body;

    if (others.full_name || others.fullname) {
      const rawFn = (others.full_name || others.fullname).trim();
      const parts = rawFn.split(/\s+/);
      others.first_name = parts[0] || "";
      others.last_name = parts.slice(1).join(" ") || "";
      others.full_name = rawFn;
      others.fullname = rawFn;
    } else if (others.first_name || others.last_name) {
      const combined = `${others.first_name || ""} ${others.last_name || ""}`.trim();
      others.full_name = combined;
      others.fullname = combined;
    }

    if (others.mobile_numbers && Array.isArray(others.mobile_numbers)) {
      const validNumbers = others.mobile_numbers.map(n => String(n).trim()).filter(Boolean);
      others.mobile_numbers = validNumbers;
      if (!others.mobile_no && validNumbers.length > 0) {
        others.mobile_no = validNumbers[0];
      }
    } else if (others.mobile_no && !others.mobile_numbers) {
      others.mobile_numbers = [String(others.mobile_no).trim()];
    }

    if (Array.isArray(others.parents)) {
      others.parents = others.parents.map(p => {
        if (!p) return p;
        const rel = (p.relation || "").toLowerCase();
        let contact = p.contact || p.mobile_no || "";
        if (!contact && rel.includes("father") && others.father_contact) {
          contact = others.father_contact;
        }
        if (!contact && rel.includes("mother") && others.mother_contact) {
          contact = others.mother_contact;
        }
        return {
          ...p,
          contact: contact || undefined,
          mobile_no: contact || undefined
        };
      });
    }

    const filter = {
      $or: [{ registration_no }, { ref_no: registration_no }]
    };

    const oldProfile = await UserModel.findOne(filter);
    if (!oldProfile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found with the given registration number",
      });
    }

    const oldImageVerification = oldProfile.image_verification;

    // Build unified update object for user_tbl
    const updateObj = { ...others };
    const effectiveDobForSave = others.date_of_birth !== undefined ? others.date_of_birth : oldProfile.date_of_birth;
    const computedSaveAge = calculateAge(effectiveDobForSave);
    if (computedSaveAge !== null) {
      updateObj.age = computedSaveAge;
    }
    if (image) updateObj.image = image;
    if (typeof status !== 'undefined') updateObj.status = status;

    // Harmonize role and type fields
    const targetRole = others.user_role || others.type_of_user;
    if (targetRole) {
      updateObj.type_of_user = targetRole;
      updateObj.user_role = targetRole;
    }

    // Check profile completeness for otherInfo status
    const requiredFields = ['height', 'pincode', 'gotra', 'rashi', 'nakshatra', 'subcaste', 'bloodgroup', 'skin_type', 'body_type', 'diet', 'drink', 'smoke', 'sunsign', 'brother_younger_unmarried', 'brother_younger_married', 'brother_elder_unmarried', 'brother_elder_married', 'sister_younger_unmarried', 'sister_younger_married', 'sister_elder_unmarried', 'sister_elder_married', 'from_age_preference', 'to_age_preference', 'from_height_preference', 'to_height_preference', 'education_preference', 'caste_preference', 'maritalstatus_preference', 'occupation_country_preference', 'contactinfo', 'any_other_info'];
    const mergedData = { ...(oldProfile.toObject ? oldProfile.toObject() : oldProfile), ...others };
    if (requiredFields.every(f => String(mergedData[f] ?? '').trim())) updateObj.otherInfo = 'Complete';

    const updatedUser = await UserModel.findOneAndUpdate(
      filter,
      { $set: updateObj },
      { new: true }
    );

    if (updatedUser) {
      const oldStatusLower = String(oldProfile.status || "").toLowerCase().trim();
      const newStatusLower = String(updatedUser.status || "").toLowerCase().trim();
      const oldImgVerLower = String(oldImageVerification || "").toLowerCase().trim();
      const newImgVerLower = String(updatedUser.image_verification || "").toLowerCase().trim();
      const isAdminAction =
        String(req.baseUrl || "").includes("/admin") ||
        String(req.user?.user_role || "").toLowerCase() === "admin";
      const adminActor = req.user?.username || "Admin";
      const regNo = updatedUser.registration_no || updatedUser.ref_no || registration_no;

      try {
        if (
          (oldImgVerLower === "pending" || (!oldImageVerification && hasNonEmptyImageUrl(updatedUser))) &&
          newImgVerLower === "active"
        ) {
          const { imageVerifiedMessage, imageVerifiedSubject } = getImageVerifiedMessage(updatedUser);
          await sendMail(updatedUser.email_id || updatedUser.username, imageVerifiedSubject, imageVerifiedMessage);
        }

        if (
          status &&
          oldProfile.status &&
          oldProfile.status !== status
        ) {
          let subject, message;

          if (isProfileUpdate === true) {
            const { activatedSubject, activatedMessage } = getActiveMessage(updatedUser);
            if (!activatedSubject || !activatedMessage) {
              throw new Error("Activation email content is missing!");
            }
            subject = activatedSubject;
            message = activatedMessage;
          } else if (isProfileUpdate === false) {
            const { deactivatedSubject, deactivatedMessage } = getDeactiveMessage(updatedUser);
            subject = deactivatedSubject;
            message = deactivatedMessage;
          }

          if (subject && message) {
            await sendMail(updatedUser.email_id || updatedUser.username, subject, message);
          }
        }
      } catch (error) {
        console.error(error.message);
      }

      if (typeof status !== "undefined" && oldStatusLower !== "active" && newStatusLower === "active") {
        await createAdminNotification({
          type: "user_activated",
          category: "users",
          title: "Member Activated",
          message: `${formatDisplayName(updatedUser) || regNo} (${regNo}) account status changed to active.`,
          target_reg_no: regNo,
          target_name: formatDisplayName(updatedUser) || undefined,
          actor_role: isAdminAction ? "Admin" : "System",
          actor_id: isAdminAction ? adminActor : "System",
          action_route: "/admin/user-table",
          metadata: { previousStatus: oldStatusLower || "pending", newStatus: "active" },
        });
      }

      if (
        (isAdminAction || (!image && !Array.isArray(others.images))) &&
        others.image_verification !== undefined &&
        oldImgVerLower !== newImgVerLower &&
        ["active", "rejected", "pending"].includes(newImgVerLower)
      ) {
        await notifyImageVerificationCompleted({
          user: updatedUser,
          status: newImgVerLower,
          actorRole: isAdminAction ? "Admin" : "System",
          actorId: isAdminAction ? adminActor : "System",
        });
      } else if (
        !isAdminAction &&
        (image !== undefined || Array.isArray(others.images)) &&
        hasNonEmptyImageUrl(updatedUser)
      ) {
        const oldImagesArr = Array.isArray(oldProfile.images) ? oldProfile.images : [];
        const newImagesArr = Array.isArray(others.images) ? others.images : null;
        const imageChanged = Boolean(
          (image && image !== oldProfile.image) ||
            (newImagesArr && JSON.stringify(newImagesArr) !== JSON.stringify(oldImagesArr))
        );
        const becamePendingWithPhoto =
          newImgVerLower === "pending" &&
          (!hasNonEmptyImageUrl(oldProfile) || oldImgVerLower !== "pending");
        if (imageChanged || becamePendingWithPhoto) {
          await notifyImageVerificationPending({
            user: updatedUser,
            imageUrl:
              image ||
              updatedUser.image ||
              (Array.isArray(updatedUser.images) ? updatedUser.images[0] : ""),
          });
        }
      }

      if (
        updatedUser.status?.toLowerCase() === "active" ||
        updatedUser.image_verification?.toLowerCase() === "active" ||
        status?.toLowerCase() === "active" ||
        req.body.status?.toLowerCase() === "active"
      ) {
        console.log("=== [CONSLODE LOG: UPDATE PROFILE ACTIVATION] Admin activated user:", updatedUser.registration_no || updatedUser.ref_no, ". Triggering creditPromoterOnAdminAction ===");
        await creditPromoterOnAdminAction(updatedUser, Date.now().toString(), updatedUser.type_of_user);
      }
    }

    if (image) {
      const blurredUrl = await blurAndGetURL(image, updatedUser.registration_no || updatedUser.ref_no || registration_no);
      await BlurredImages.findOneAndUpdate(
        { user_id: updatedUser.registration_no || updatedUser.ref_no || registration_no },
        { $set: { blurredImage: blurredUrl } },
        { upsert: true, new: true }
      );
    }

    const normalizedUpdatedUser = withDynamicAge(updatedUser);

    res.status(200).json({
      success: true,
      data: { profile: normalizedUpdatedUser, user: normalizedUpdatedUser },
      message: "Profile Updated Successfully.",
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to update profile");
  }
};

const getAllUserDetails = async (req, res) => {
  try {
    const casteFilter = getCasteFilter(req);
    const { user_role: userRole, ref_no: loggedInUserId } = req.user;
    const { page, pageSize } = getPaginationParams(req);
    const isAdmin = userRole?.toLowerCase() === "admin";
    const isFreeViewer = userRole === "FreeUser";

    const sourceParams = { ...(req.query || {}), ...(req.body || {}) };
    const rawStatus = String(sourceParams.status || "").trim().toLowerCase();
    const rawUserType = String(sourceParams.userType || "").trim().toLowerCase();
    const rawSearch = String(sourceParams.search || "").trim();
    const rawFromDate = String(sourceParams.fromDate || "").trim();
    const rawToDate = String(sourceParams.toDate || "").trim();

    const andConditions = [{ ref_no: { $ne: loggedInUserId } }];
    if (casteFilter) {
      andConditions.push({ caste: casteFilter });
    }

    if (rawStatus && rawStatus !== "all" && rawStatus !== "status") {
      if (rawStatus === "expires" || rawStatus === "expired") {
        andConditions.push({
          $or: [
            { status: { $in: ["expires", "Expires", "expired", "Expired"] } },
            { expiry_date: { $lt: new Date() } },
          ],
        });
      } else {
        andConditions.push({
          status: { $regex: new RegExp(`^${escapeRegex(rawStatus)}$`, "i") },
        });
      }
    }

    if (rawUserType && rawUserType !== "all") {
      let rolePattern = escapeRegex(rawUserType);
      if (rawUserType === "free" || rawUserType === "freeuser") {
        rolePattern = "free|freeuser";
      } else if (rawUserType === "silver" || rawUserType === "silveruser") {
        rolePattern = "silver|silveruser";
      } else if (rawUserType === "premium" || rawUserType === "premiumuser") {
        rolePattern = "premium|premiumuser";
      } else if (rawUserType === "assistance") {
        rolePattern = "assistance";
      }
      const roleRx = new RegExp(`^(${rolePattern})$`, "i");
      andConditions.push({
        $or: [{ type_of_user: roleRx }, { user_role: roleRx }],
      });
    }

    if (rawFromDate || rawToDate) {
      const dateFilter = {};
      if (rawFromDate) {
        const start = new Date(`${rawFromDate}T00:00:00.000Z`);
        if (!Number.isNaN(start.getTime())) dateFilter.$gte = start;
      }
      if (rawToDate) {
        const end = new Date(`${rawToDate}T23:59:59.999Z`);
        if (!Number.isNaN(end.getTime())) dateFilter.$lte = end;
      }
      if (Object.keys(dateFilter).length > 0) {
        andConditions.push({ createdAt: dateFilter });
      }
    }

    if (rawSearch) {
      const searchRx = new RegExp(escapeRegex(rawSearch), "i");
      andConditions.push({
        $or: [
          { registration_no: searchRx },
          { ref_no: searchRx },
          { first_name: searchRx },
          { last_name: searchRx },
          { full_name: searchRx },
          { username: searchRx },
          { email_id: searchRx },
          { mobile_no: searchRx },
        ],
      });
    }

    const matchFilter = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

    const projection = {
      ...(!isAdmin && { password: 0 }),
      __v: 0
    };

    // Index-backed parallel count + paginated fetch (replaces full-collection $facet + $dateFromString sort)
    const [totalRecords, rawUsers] = await Promise.all([
      UserModel.countDocuments(matchFilter),
      UserModel.find(matchFilter)
        .select(projection)
        .sort({ createdAt: -1, _id: -1 })
        .skip(page * pageSize)
        .limit(pageSize)
        .lean()
    ]);

    const data = rawUsers.map((u) => {
      const fullName =
        u.full_name && u.full_name !== ""
          ? u.full_name
          : `${u.first_name || ""} ${u.last_name || ""}`.trim();
      return {
        ...u,
        full_name: fullName,
        mobile_no: isFreeViewer ? null : u.mobile_no,
        email_id: isFreeViewer ? null : u.email_id,
      };
    });

    const userDetails = await processUserImages(
      data,
      loggedInUserId,
      userRole
    );

    return res.status(200).json({
      success: true,
      content: userDetails,
      currentPage: page,
      pageSize,
      totalRecords
    });

  } catch (error) {
    console.error("getAllUserDetails error:", error);
    return handleControllerError(res, error, "Failed to fetch user details");
  }
};

const getProfilesRenewal = async (req, res) => {
  try {
    const { page = 0, pageSize = 50, search } = req.query;
    const skip = parseInt(page) * parseInt(pageSize);
    const limit = parseInt(pageSize);

    let filterConditions = {
      user_role: { $ne: "admin" },
      $or: [
        { status: "Pending" },
        { status: "pending" },
        { status: "inactive" },
        { status: "expires" },
        { expiry_date: { $lt: new Date() } },
      ],
    };

    if (search) {
      filterConditions.$and = [
        {
          $or: [
            { registration_no: { $regex: search, $options: "i" } },
            { ref_no: { $regex: search, $options: "i" } },
            { first_name: { $regex: search, $options: "i" } },
            { username: { $regex: search, $options: "i" } },
            { email_id: { $regex: search, $options: "i" } },
          ],
        },
      ];
    }

    const [total, users] = await Promise.all([
      UserModel.countDocuments(filterConditions),
      UserModel.aggregate([
        { $match: filterConditions },
        {
          $project: {
            username: 1,
            user_role: 1,
            status: 1,
            registration_no: { $ifNull: ["$registration_no", "$ref_no"] },
            ref_no: { $ifNull: ["$ref_no", "$registration_no"] },
            first_name: 1,
            email_id: { $ifNull: ["$email_id", "$username"] },
            gender: 1,
            date_of_birth: 1,
            age: 1,
            expiry_date: 1,
            mobile_no: 1,
            plan_type: { $ifNull: ["$plan_type", "$type_of_user", "$user_role"] },
            created_at: { $ifNull: ["$created_at", "$createdAt", "$registration_date"] },
          },
        },
        { $sort: { expiry_date: 1 } },
        { $skip: skip },
        { $limit: limit },
      ]),
    ]);

    const currentDate = new Date();
    const processedUsers = users.map((user) => {
      const isExpired = new Date(user.expiry_date) < currentDate;
      const daysUntilExpiry = !isExpired
        ? Math.ceil(
          (new Date(user.expiry_date) - currentDate) / (1000 * 60 * 60 * 24)
        )
        : 0;

      let finalStatus = isExpired ? "expired" : user.status?.toLowerCase();

      return withDynamicAge({
        ...user,
        status: finalStatus,
        days_until_expiry: daysUntilExpiry,
        expiry_message: isExpired
          ? `Account expired on ${new Date(user.expiry_date).toLocaleDateString()}`
          : `Account expires in ${daysUntilExpiry} days`,
        can_renew: true,
        renewal_eligible: !["banned", "suspended"].includes(finalStatus),
      });
    });

    res.json({
      success: true,
      content: processedUsers,
      currentPage: parseInt(page),
      pageSize: limit,
      totalRecords: total,
    });
  } catch (error) {
    console.error("Renewal profiles API error:", error);
    return handleControllerError(res, error, "Failed to fetch renewal profiles");
  }
};

const getMyMatches = async (req, res) => {
  try {
    const userRegNo = req.user.ref_no;
    const userRole = req.user.user_role;
    const { page = 0, pageSize = 10 } = getPaginationParams(req);

    const myProfile = await UserModel.findOne({
      $or: [{ registration_no: userRegNo }, { ref_no: userRegNo }]
    })
      .select({
        gender: 1,
        from_age_preference: 1,
        to_age_preference: 1,
        from_height_preference: 1,
        to_height_preference: 1,
        caste_preference: 1,
        education_preference: 1
      })
      .lean();

    if (!myProfile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found for current user."
      });
    }

    // Build match criteria directly on user_tbl
    const matchCriteria = {
      $and: [
        { registration_no: { $ne: userRegNo } },
        { ref_no: { $ne: userRegNo } },
        { status: "active" }
      ]
    };

    // Caste restriction
    const casteFilter = getCasteFilter(req);
    if (casteFilter) {
      matchCriteria.caste = casteFilter;
    }

    // Gender filter
    if (myProfile.gender) {
      const genderMap = {
        bride: "bridegroom",
        bridegroom: "bride",
        male: "female",
        female: "male"
      };
      const oppositeGender = genderMap[myProfile.gender.toLowerCase()];
      if (oppositeGender) {
        matchCriteria.gender = new RegExp(`^${oppositeGender}$`, "i");
      }
    }

    // Dynamic age preference filter (computes live age from date_of_birth, falls back to age)
    const hasAgePreference = Boolean(myProfile.from_age_preference && myProfile.to_age_preference);
    const minAgePref = parseInt(myProfile.from_age_preference, 10);
    const maxAgePref = parseInt(myProfile.to_age_preference, 10);

    // Height filter
    if (myProfile.from_height_preference && myProfile.to_height_preference) {
      const extractCm = (heightStr) => {
        const match = heightStr.match(/(\d+)cm/);
        return match ? parseInt(match[1]) : null;
      };

      const fromCm = extractCm(myProfile.from_height_preference);
      const toCm = extractCm(myProfile.to_height_preference);

      if (fromCm && toCm) {
        const minCm = Math.min(fromCm, toCm);
        const maxCm = Math.max(fromCm, toCm);
        const cmList = [];
        for (let cm = minCm; cm <= maxCm; cm++) {
          cmList.push(cm);
        }
        matchCriteria.height = {
          $regex: new RegExp(`(${cmList.join('|')})\\s*cm`, 'i')
        };
      }
    }

    // Caste preference filter
    if (
      myProfile.caste_preference &&
      !myProfile.caste_preference.toLowerCase().includes("any")
    ) {
      matchCriteria.caste = myProfile.caste_preference;
    }

    const matchPipeline = [
      { $match: matchCriteria },
      {
        $addFields: {
          age: buildEffectiveAgeExpr(),
        },
      },
      ...(hasAgePreference && !Number.isNaN(minAgePref) && !Number.isNaN(maxAgePref)
        ? [{ $match: { age: { $gte: minAgePref, $lte: maxAgePref } } }]
        : []),
    ];

    const [{ metadata: matchMeta, data: matches }] = await UserModel.aggregate([
      ...matchPipeline,
      {
        $facet: {
          metadata: [{ $count: "totalRecords" }],
          data: [
            {
              $addFields: {
                type_priority: {
                  $switch: {
                    branches: [
                      { case: { $regexMatch: { input: { $ifNull: ["$type_of_user", "$user_role"] }, regex: /premium/i } }, then: 1 },
                      { case: { $regexMatch: { input: { $ifNull: ["$type_of_user", "$user_role"] }, regex: /silver/i } }, then: 2 },
                      { case: { $regexMatch: { input: { $ifNull: ["$type_of_user", "$user_role"] }, regex: /free/i } }, then: 3 }
                    ],
                    default: 4
                  }
                }
              }
            },
            // Sort by user type first, then by latest creation/_id (avoids per-row date parsing across all matches)
            { $sort: { type_priority: 1, createdAt: -1, _id: -1 } },
            { $skip: page * pageSize },
            { $limit: pageSize },
            {
              $addFields: {
                user_details: {
                  user_role: { $ifNull: ["$user_role", "$type_of_user", "FreeUser"] },
                  status: "$status",
                  UpdateStatus: "$UpdateStatus",
                  counter: "$counter",
                  last_loggedin: "$last_loggedin",
                  ref_no: { $ifNull: ["$ref_no", "$registration_no"] }
                },
                mobile_no: {
                  $cond: [
                    { $eq: [req.user.user_role, "FreeUser"] },
                    null,
                    "$mobile_no"
                  ]
                },
                email_id: {
                  $cond: [
                    { $eq: [req.user.user_role, "FreeUser"] },
                    null,
                    { $ifNull: ["$email_id", "$username"] }
                  ]
                }
              }
            },
            {
              $project: {
                ...(userRole?.toLowerCase() !== "admin" && { password: 0 }),
                type_priority: 0,
                __v: 0
              }
            }
          ],
        },
      },
    ]).exec();

    const totalRecords = matchMeta?.[0]?.totalRecords || 0;

    const processedMatches = await processUserImages(
      matches,
      userRegNo,
      req.user.user_role
    );

    return res.status(200).json({
      success: true,
      content: processedMatches,
      currentPage: page,
      pageSize,
      totalRecords,
      appliedFilters: {
        preferences: {
          age: {
            from: myProfile?.from_age_preference,
            to: myProfile?.to_age_preference
          },
          height: {
            from: myProfile?.from_height_preference,
            to: myProfile?.to_height_preference
          },
          caste: myProfile?.caste_preference,
          education: myProfile?.education_preference
        }
      }
    });
  } catch (error) {
    return handleControllerError(res, error, "An error occurred while fetching matches");
  }
};

const searchUsersByInput = async (req, res) => {
  try {
    const { input } = req.query;

    if (!input || input.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Search input is required",
      });
    }

    const cleanedInput = input.trim().replace(/^["']+|["']+$/g, "");
    if (!cleanedInput) {
      return res.status(400).json({
        success: false,
        message: "Search input is required",
      });
    }

    const parsedLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 40;
    const isAdmin = req.user.user_role?.toLowerCase() === "admin";
    const casteFilter = getCasteFilter(req);
    const projection = {
      ...(!isAdmin && { password: 0 }),
      __v: 0,
    };

    const escapedInput = escapeRegex(cleanedInput);
    const words = cleanedInput.split(/\s+/);
    let users = [];

    // Fast Path A: Direct indexed lookup for exact/prefix registration numbers (e.g. "S6401", "SS102")
    if (/^[a-z]{1,4}\d+$/i.test(cleanedInput)) {
      const upperCode = cleanedInput.toUpperCase();
      const exactQuery = {
        $or: [{ registration_no: upperCode }, { ref_no: upperCode }],
        ...(casteFilter ? { caste: casteFilter } : {}),
      };
      users = await UserModel.find(exactQuery)
        .select(projection)
        .limit(limit)
        .lean();

      if (users.length === 0) {
        const prefixRegex = { $regex: `^${escapedInput}`, $options: "i" };
        users = await UserModel.find({
          $or: [{ registration_no: prefixRegex }, { ref_no: prefixRegex }],
          ...(casteFilter ? { caste: casteFilter } : {}),
        })
          .select(projection)
          .sort({ _id: -1 })
          .limit(limit)
          .lean();
      }
    }

    // Fast Path B: Direct indexed lookup for email addresses
    if (users.length === 0 && cleanedInput.includes("@")) {
      const lowerEmail = cleanedInput.toLowerCase();
      users = await UserModel.find({
        $or: [{ email_id: lowerEmail }, { username: lowerEmail }],
        ...(casteFilter ? { caste: casteFilter } : {}),
      })
        .select(projection)
        .limit(limit)
        .lean();
    }

    // Fast Path C: Direct indexed lookup for phone numbers (4+ consecutive digits)
    if (users.length === 0 && /^\d{4,}$/.test(cleanedInput)) {
      const digitRegex = { $regex: `^${escapedInput}` };
      users = await UserModel.find({
        $or: [
          { mobile_no: cleanedInput },
          { mobile_no: digitRegex },
          { mobile_numbers: cleanedInput },
          { registration_no: { $regex: escapedInput, $options: "i" } },
          { ref_no: { $regex: escapedInput, $options: "i" } },
        ],
        ...(casteFilter ? { caste: casteFilter } : {}),
      })
        .select(projection)
        .sort({ _id: -1 })
        .limit(limit)
        .lean();
    }

    // General search across indexed name/email/ID/mobile fields with safe escaping & bounded limit
    if (users.length === 0) {
      const fullRegex = { $regex: escapedInput, $options: "i" };
      const searchConditions = [
        { full_name: fullRegex },
        { first_name: fullRegex },
        { last_name: fullRegex },
        { email_id: fullRegex },
        { username: fullRegex },
        { registration_no: fullRegex },
        { ref_no: fullRegex },
        { mobile_no: fullRegex },
      ];

      if (words.length > 1) {
        const w1 = escapeRegex(words[0]);
        const w2 = escapeRegex(words[1]);
        searchConditions.push({
          $and: [
            { first_name: { $regex: w1, $options: "i" } },
            { last_name: { $regex: w2, $options: "i" } },
          ],
        });
        searchConditions.push({
          $and: [
            { first_name: { $regex: w2, $options: "i" } },
            { last_name: { $regex: w1, $options: "i" } },
          ],
        });
        if (words.length > 2) {
          const remaining = escapeRegex(words.slice(2).join(" "));
          searchConditions.push({
            $and: [
              { first_name: { $regex: w1, $options: "i" } },
              { last_name: { $regex: `${w2}\\s+${remaining}`, $options: "i" } },
            ],
          });
          searchConditions.push({
            $and: [
              { first_name: { $regex: `${w1}\\s+${w2}`, $options: "i" } },
              { last_name: { $regex: remaining, $options: "i" } },
            ],
          });
        }
      }

      const queryOptions = casteFilter
        ? { $and: [{ caste: casteFilter }, { $or: searchConditions }] }
        : { $or: searchConditions };

      users = await UserModel.find(queryOptions)
        .select(projection)
        .sort({ _id: -1 })
        .limit(limit)
        .lean();
    }

    const isFreeUser = req.user.user_role === "FreeUser";
    const mappedUsers = users.map((user) => {
      const regNo = user.registration_no || user.ref_no || "";
      const userObj = {
        ...user,
        registration_no: regNo,
        ref_no: regNo,
        user_role: user.user_role || user.type_of_user || "FreeUser",
        type_of_user: user.type_of_user || user.user_role || "FreeUser",
        mobile_no: isFreeUser ? null : user.mobile_no,
        email_id: isFreeUser ? null : (user.email_id || user.username),
      };

      if (!isAdmin) {
        delete userObj.password;
      }

      return userObj;
    });

    const processed = await processUserImages(mappedUsers, req.user.ref_no, req.user.user_role);

    if (!processed || processed.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No users found matching the input.",
        users: null,
      });
    }

    return res.status(200).json({
      success: true,
      users: processed,
    });
  } catch (error) {
    console.error("Search error:", error);
    return handleControllerError(res, error, "Server error during search");
  }
};

const upgradeUser = async (req, res) => {
  try {
    const { registration_no } = req.params;
    const { userType, amountPaid, paidType, referenceNumber } = req.body;

    const filter = {
      $or: [{ registration_no }, { ref_no: registration_no }]
    };

    const profile = await UserModel.findOne(filter);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    const effectiveRegNo = profile.registration_no || profile.ref_no || registration_no;

    let targetUserType = userType || "PremiumUser";
    const lowerType = (targetUserType || "").toLowerCase();
    if (lowerType.includes("silver")) {
      targetUserType = "SilverUser";
    } else if (lowerType.includes("premium")) {
      targetUserType = "PremiumUser";
    }

    const today = new Date();
    let updatedExpiryDate = new Date();

    if (targetUserType === "SilverUser") {
      updatedExpiryDate.setMonth(today.getMonth() + 6);
    } else if (targetUserType === "PremiumUser") {
      updatedExpiryDate.setFullYear(today.getFullYear() + 1);
    }

    let finalAmount = Number(amountPaid);
    if (isNaN(finalAmount) || typeof amountPaid === "undefined" || amountPaid === "" || finalAmount === 0) {
      if (targetUserType === "SilverUser") finalAmount = 799;
      else if (targetUserType === "PremiumUser") finalAmount = 999;
      else finalAmount = 0;
    }

    const lastTrans = await TransactionModel.findOne({}).sort({ transaction_id: -1, transcation_id: -1 }).lean();
    const lastId = lastTrans?.transaction_id || lastTrans?.transcation_id || 0;
    let nextId = Number(lastId) + 1;
    while (await TransactionModel.exists({ $or: [{ transaction_id: nextId }, { transcation_id: nextId }] })) {
      nextId++;
    }

    await TransactionModel.updateMany(
      { $or: [{ registration_no: effectiveRegNo }, { registration_no }] },
      { $set: { is_handled: true } }
    );

    const newTransaction = new TransactionModel({
      registration_no: effectiveRegNo,
      transaction_id: nextId,
      transcation_id: nextId,
      PG_id: `PG_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`,
      bank_ref_num: referenceNumber || Date.now().toString(),
      mode: "Admin Approval",
      amount: finalAmount,
      original_amount: finalAmount,
      discount_applied: 0,
      status: "success",
      orderno: `ORD_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`,
      usertype: targetUserType,
      is_handled: true,
    });
    await newTransaction.save();

    const oldStatus = profile.status;
    const isRenewal =
      Boolean(profile.expiry_date) ||
      ["expires", "expired"].includes(String(oldStatus || "").toLowerCase());

    // Single unified update directly on user_tbl
    const updatedUser = await UserModel.findOneAndUpdate(
      filter,
      {
        $set: {
          type_of_user: targetUserType,
          user_role: targetUserType,
          expiry_date: updatedExpiryDate,
          status: "active",
        },
      },
      { new: true }
    );

    if (updatedUser && oldStatus !== "active") {
      try {
        const { activatedSubject, activatedMessage } = getActiveMessage(updatedUser);
        if (activatedSubject && activatedMessage) {
          await sendMail(updatedUser.email_id || updatedUser.username, activatedSubject, activatedMessage);
        }
      } catch (emailErr) {
        console.error("Failed to send activation email during admin upgrade:", emailErr.message);
      }
    }

    if (updatedUser) {
      console.log("=== [CONSLODE LOG: UPGRADE USER ACTIVATION] Admin upgraded user:", effectiveRegNo, ". Triggering creditPromoterOnAdminAction ===");
      await creditPromoterOnAdminAction(updatedUser, Date.now().toString(), userType);
      await notifyUserUpgraded({
        user: updatedUser,
        targetRegNo: effectiveRegNo,
        planType: targetUserType,
        amount: finalAmount,
        source: "admin_upgrade",
        actorRole: "Admin",
        actorId: req.user?.username || "Admin",
        isRenewal,
      });
    }

    return res.status(200).json({
      success: true,
      message: "User upgraded successfully",
      data: {
        registration_no: effectiveRegNo,
        userType: targetUserType,
        expiry_date: updatedExpiryDate,
        status: "active",
      },
    });
  } catch (error) {
    console.error("upgradeUser error:", error);
    return handleControllerError(res, error, "Failed to upgrade user");
  }
};

const getAllUserImageVerification = async (req, res) => {
  try {
    const { page, pageSize } = getPaginationParams(req);
    const search = String(req.body?.search || req.query?.search || "").trim();
    const andConditions = [
      { image_verification: { $in: ["pending", "Pending"] } },
      NON_EMPTY_IMAGE_FILTER,
    ];
    if (search) {
      const searchRx = new RegExp(escapeRegex(search), "i");
      andConditions.push({
        $or: [
          { ref_no: searchRx },
          { registration_no: searchRx },
          { first_name: searchRx },
          { last_name: searchRx },
          { full_name: searchRx },
          { email_id: searchRx },
        ],
      });
    }
    const filter = { $and: andConditions };

    const totalRecords = await UserModel.countDocuments(filter);
    const rawContent = await UserModel.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(page * pageSize)
      .limit(pageSize)
      .select({
        ref_no: 1,
        registration_no: 1,
        first_name: 1,
        last_name: 1,
        full_name: 1,
        email_id: 1,
        gender: 1,
        user_role: 1,
        image: 1,
        images: 1,
        image_verification: 1,
        registration_date: 1,
      })
      .lean();

    const content = rawContent.map((u) => ({
      ...u,
      image: u.image || (Array.isArray(u.images) && u.images[0]) || "",
    }));

    return res.status(200).json({
      success: true,
      content,
      currentPage: page,
      pageSize,
      totalRecords,
    });
  } catch (error) {
    console.error("getAllUserImageVerification error:", error);
    return handleControllerError(res, error, "Failed to fetch image verification data");
  }
};

const changePassword = async (req, res) => {
  try {
    const { registration_no } = req.params;
    const { oldPassword, newPassword } = req.body;

    const user = await UserModel.findOne({
      $or: [{ ref_no: registration_no }, { registration_no }]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Plain text comparison
    if (user.password !== oldPassword) {
      return res.status(400).json({
        success: false,
        message: "Old password is incorrect.",
      });
    }

    // Save new password directly
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to change password");
  }
};

const submitQrPayment = async (req, res) => {
  try {
    const { registration_no, user_id, planName, amount } = req.body;

    let query = {};
    if (registration_no) query = { $or: [{ registration_no }, { ref_no: registration_no }] };
    else if (user_id) query = { _id: user_id };
    else return res.status(400).json({ success: false, message: "User identification required" });

    const user = await UserModel.findOne(query);
    if (!user) {
      return res.status(404).json({ success: false, message: "User profile not found" });
    }

    const regNo = user.registration_no || user.ref_no || registration_no;

    const lastTrans = await TransactionModel.findOne({}).sort({ transaction_id: -1, transcation_id: -1 }).lean();
    const lastId = lastTrans?.transaction_id || lastTrans?.transcation_id || 0;
    let nextId = Number(lastId) + 1;
    while (await TransactionModel.exists({ $or: [{ transaction_id: nextId }, { transcation_id: nextId }] })) {
      nextId++;
    }

    let finalAmount = amount || 999;
    const lowerPlan = (planName || "").toLowerCase();
    let targetUserType = planName || "PremiumUser";
    if (lowerPlan === "silveruser" || lowerPlan === "silver" || lowerPlan.includes("silver")) {
      finalAmount = amount || 799;
      targetUserType = "SilverUser";
    } else if (lowerPlan === "premiumuser" || lowerPlan === "premium" || lowerPlan.includes("premium")) {
      finalAmount = amount || 999;
      targetUserType = "PremiumUser";
    } else if (lowerPlan === "assistance" || lowerPlan.includes("assistance")) {
      finalAmount = amount || 1499;
      targetUserType = "Assistance";
    }

    const uniqueOrderNo = `ORD_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`;
    const uniquePgId = `PG_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`;

    const newTransaction = new TransactionModel({
      registration_no: regNo,
      transaction_id: nextId,
      transcation_id: nextId,
      PG_id: uniquePgId,
      bank_ref_num: uniquePgId,
      mode: "Admin Approval",
      amount: finalAmount,
      original_amount: finalAmount,
      discount_applied: 0,
      status: "PENDING",
      orderno: uniqueOrderNo,
      usertype: targetUserType,
      is_handled: false,
    });

    await newTransaction.save();

    await createAdminNotification({
      type: "qr_payment_submitted",
      category: "payments",
      title: "QR Payment Submitted",
      message: `${formatDisplayName(user) || regNo} (${regNo}) submitted a QR payment of ₹${finalAmount} for ${targetUserType}.`,
      target_reg_no: regNo,
      target_name: formatDisplayName(user) || undefined,
      actor_role: "User",
      actor_id: regNo,
      action_route: "/admin/onlinetransaction",
      metadata: {
        plan: targetUserType,
        amount: Number(finalAmount) || 0,
        orderno: newTransaction.orderno,
      },
      dedupe_key: `qr_payment_submitted:${newTransaction.orderno}`,
    });

    return res.status(200).json({
      success: true,
      message: "Payment request submitted successfully",
      transaction: newTransaction
    });
  } catch (error) {
    console.error("Error submitting QR payment:", error);
    return handleControllerError(res, error, "Failed to submit QR payment");
  }
};

module.exports = {
  getProfileByRegistrationNo,
  updateProfile,
  getAllUserDetails,
  changePassword,
  searchUsersByInput,
  getMyMatches,
  DeleteImage,
  getAllUserImageVerification,
  upgradeUser,
  getProfilesRenewal,
  submitQrPayment
};
