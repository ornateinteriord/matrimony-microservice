const asyncHandler = require("express-async-handler");
const Interest = require("../../models/Intrest/Intrest");
const Profile = require("../../models/profile");
const profile = require("../../models/profile");
const { processUserImages } = require("../../utils/SecureImageHandler");
const { getPaginationParams } = require("../../utils/pagination");
const { getCasteFilter } = require("../../utils/casteFilter");


const expressInterest = asyncHandler(async (req, res) => {
  const { sender, recipient, message } = req.body;

  if (!sender || !recipient) {
    return res.status(400).json({ message: "Sender and recipient are required" });
  }


  const [senderuser, recipientuser] = await Promise.all([
    Profile.findOne({ registration_no: sender }),
    Profile.findOne({ registration_no: recipient })
  ]);

  if (!senderuser || !recipientuser) {
    return res.status(404).json({ message: "Profiles not found" });
  }

  const existingInterest = await Interest.findOne({
    $or: [
      { senderuser: senderuser._id, recipientuser: recipientuser._id },
      { sender, recipient }
    ]
  });

  if (existingInterest) {
    return res.status(400).json({
      message: "Interest already exists",
      existingInterest
    });
  }

  try {
    const interest = await Interest.create({
      senderuser: senderuser._id,
      recipientuser: recipientuser._id,
      sender,
      recipient,
      message,
      status: 'pending'
    });
    return res.status(201).json(interest);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already expressed interest in this profile."
      });
    }
    throw err;
  }
});


const getReceivedInterests = asyncHandler(async (req, res) => {
  try {
    const { recipient } = req.params;
    const recipientRole = req.user.user_role;
    const loggedInUserId = req.user.ref_no;

    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: "Recipient registration number is required",
      });
    }
    const { page, pageSize } = getPaginationParams(req);
    const interestQuery = { recipient, status: "pending" };
    const [totalRecords, paginatedInterests] = await Promise.all([
      Interest.countDocuments(interestQuery),
      Interest.find(interestQuery)
        .sort({ createdAt: -1, _id: -1 })
        .skip(page * pageSize)
        .limit(pageSize)
        .lean(),
    ]);

    const senderIds = paginatedInterests.map((i) => i.sender);
    const excludeFields = recipientRole === "FreeUser" ? "-mobile_no -email_id" : "";
    const casteFilter = getCasteFilter(req);

    let senderProfiles = senderIds.length > 0
      ? await Profile.find({
          registration_no: { $in: senderIds },
          ...(casteFilter ? { caste: casteFilter } : {}),
        })
          .select(excludeFields)
          .lean()
      : [];

    senderProfiles = await processUserImages(senderProfiles, loggedInUserId, recipientRole);
    const senderProfileMap = new Map(senderProfiles.map((p) => [p.registration_no, p]));

    const populatedInterests = paginatedInterests.map((interest) => ({
      ...interest,
      sender: senderProfileMap.get(interest.sender) || null,
    }));

    return res.status(200).json({
      success: true,
      content: populatedInterests,
      currentPage: page,
      pageSize,
      totalRecords,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


const getSentInterests = asyncHandler(async (req, res) => {
  try {
    const { sender } = req.params;
    const senderRole = req.user.user_role;
    const loggedInUserId = req.user.ref_no;

    if (!sender) {
      return res.status(400).json({
        success: false,
        message: "Sender registration number is required",
      });
    }

    const { page, pageSize } = getPaginationParams(req);
    const interestQuery = { sender, status: "pending" };
    const [totalRecords, paginatedInterests] = await Promise.all([
      Interest.countDocuments(interestQuery),
      Interest.find(interestQuery)
        .sort({ createdAt: -1, _id: -1 })
        .skip(page * pageSize)
        .limit(pageSize)
        .lean(),
    ]);

    const recipientIds = paginatedInterests.map((i) => i.recipient);
    const excludeFields = senderRole === "FreeUser" ? "-mobile_no -email_id" : "";
    const casteFilter = getCasteFilter(req);

    let recipientProfiles = recipientIds.length > 0
      ? await Profile.find({
          registration_no: { $in: recipientIds },
          ...(casteFilter ? { caste: casteFilter } : {}),
        })
          .select(excludeFields)
          .lean()
      : [];

    recipientProfiles = await processUserImages(recipientProfiles, loggedInUserId, senderRole);
    const recipientProfileMap = new Map(recipientProfiles.map((p) => [p.registration_no, p]));

    const populatedInterests = paginatedInterests.map((interest) => ({
      ...interest,
      recipientdata: recipientProfileMap.get(interest.recipient) || null,
    }));

    return res.status(200).json({
      success: true,
      content: populatedInterests,
      currentPage: page,
      pageSize,
      totalRecords,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


const cancelInterestRequest = asyncHandler(async (req, res) => {
  try {
    const { sender, recipient, isConnectionRemove = false } = req.body;

    if (!sender || !recipient) {
      return res.status(400).json({
        success: false,
        message: "Both sender and recipient registration numbers are required"
      });
    }

    let deletedRecord;

    if (isConnectionRemove) {
      // Delete accepted connection
      deletedRecord = await Interest.findOneAndDelete({
        sender,
        recipient,
        status: "accepted"
      });

      if (!deletedRecord) {
        return res.status(404).json({
          success: false,
          message: "Accepted connection not found or already removed"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Connection successfully removed",
        data: {
          sender: deletedRecord.sender,
          recipient: deletedRecord.recipient,
          deletedAt: new Date()
        }
      });
    }

    // Otherwise, delete pending request
    deletedRecord = await Interest.findOneAndDelete({
      sender,
      recipient,
      status: "pending"
    });

    if (!deletedRecord) {
      return res.status(404).json({
        success: false,
        message:
          "Interest request not found, already processed, or you don't have permission to cancel it"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interest request successfully cancelled",
      data: {
        sender: deletedRecord.sender,
        recipient: deletedRecord.recipient,
        deletedAt: new Date()
      }
    });
  } catch (error) {
    console.error("Cancel Interest Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});


const getInterestStatus = asyncHandler(async (req, res) => {
  const { sender, recipient } = req.params;

  if (!sender || !recipient) {
    res.status(400);
    throw new Error("Both registration numbers are required");
  }

  const interest = await Interest.findOne({
    $or: [
      { sender, recipient },
      { sender: recipient, recipient: sender }
    ]
  }).lean();



  if (!interest) {
    return res.status(200).json({ status: "none" });

  }

  res.status(200).json({
    data: {
      status: interest.status,
      interestId: interest._id,
      message: interest.message,
      senderProfile: interest.sender,
      recipientProfile: interest.recipient,
      isSender: interest.sender === sender
    }
  });

});


const updateInterestStatus = asyncHandler(async (req, res) => {
  const { registration_no } = req.params; // This is sender
  const { recipient, status } = req.body;

  if (!registration_no || !recipient || !status) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  if (!["accepted", "rejected", "withdrawn"].includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  const interest = await Interest.findOneAndUpdate(
    {
      sender: registration_no,
      recipient,
    },
    {
      status,
      recipientViewed: status !== "withdrawn" ? false : true,
    },
    { new: true }
  );

  if (!interest) {
    return res.status(404).json({ message: "Interest not found" });
  }

  res.status(200).json({ success: true, data: interest });
});


const getAcceptedInterests = asyncHandler(async (req, res) => {
  try {
    const { recipient } = req.params;
    const recipientRole = req.user.user_role;
    const loggedInUserId = req.user.ref_no;

    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: "Recipient registration number is required"
      });
    }

    const { page, pageSize } = getPaginationParams(req);
    const interestQuery = { recipient, status: "accepted" };
    const [totalRecords, paginatedInterests] = await Promise.all([
      Interest.countDocuments(interestQuery),
      Interest.find(interestQuery)
        .sort({ updatedAt: -1, _id: -1 })
        .skip(page * pageSize)
        .limit(pageSize)
        .lean(),
    ]);

    const senderRegistrationNos = paginatedInterests.map(i => i.sender);
    const excludeFields = recipientRole === 'FreeUser' ? '-mobile_no -email_id' : '';
    const casteFilter = getCasteFilter(req);

    let senderProfiles = senderRegistrationNos.length > 0
      ? await Profile.find({
          registration_no: { $in: senderRegistrationNos },
          ...(casteFilter ? { caste: casteFilter } : {}),
        }).select(excludeFields).lean()
      : [];

    senderProfiles = await processUserImages(senderProfiles, loggedInUserId, recipientRole);
    const senderProfileMap = new Map(senderProfiles.map(p => [p.registration_no, p]));

    const populatedInterests = paginatedInterests.map(interest => ({
      ...interest,
      sender: senderProfileMap.get(interest.sender) || null,
    }));

    return res.status(200).json({
      success: true,
      content: populatedInterests,
      currentPage: page,
      pageSize: pageSize,
      totalRecords: totalRecords,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});


const getInterestCounts = asyncHandler(async (req, res) => {
  const { registrationNo } = req.params;

  if (!registrationNo) {
    return res.status(400).json({
      message: "Registration number is required"
    });
  }

  try {
    // Single indexed aggregation pass instead of 3 separate countDocuments scans
    const [agg] = await Interest.aggregate([
      {
        $match: {
          $or: [
            { recipient: registrationNo, status: { $in: ["pending", "accepted"] } },
            { sender: registrationNo, status: "pending" },
          ],
        },
      },
      {
        $group: {
          _id: null,
          received: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$recipient", registrationNo] },
                    { $eq: ["$status", "pending"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          sent: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$sender", registrationNo] },
                    { $eq: ["$status", "pending"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          accepted: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$recipient", registrationNo] },
                    { $eq: ["$status", "accepted"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    res.status(200).json({
      received: agg?.received || 0,
      sent: agg?.sent || 0,
      accepted: agg?.accepted || 0,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching interest counts",
      error: error.message
    });
  }
});

const getAcceptedConnections = asyncHandler(async (req, res) => {
  try {
    const { userId } = req.params;
    const userRole = req.user.user_role;

    if (!userId) {
      return res.status(400).json({
        message: "User registration number is required"
      });
    }

    const { page, pageSize } = getPaginationParams(req);
    const skip = page * pageSize;

    const connQuery = {
      $or: [
        { sender: userId, status: 'accepted' },
        { recipient: userId, status: 'accepted' }
      ]
    };

    const [totalRecords, acceptedConnections] = await Promise.all([
      Interest.countDocuments(connQuery),
      Interest.find(connQuery)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
    ]);

    const profileIds = acceptedConnections.map(conn =>
      conn.sender === userId ? conn.recipient : conn.sender
    );

    const excludeFields = userRole === 'FreeUser' ? '-mobile_no -email_id' : '';
    const casteFilter = getCasteFilter(req);
    let profiles = profileIds.length > 0
      ? await Profile.find({
          registration_no: { $in: profileIds },
          ...(casteFilter ? { caste: casteFilter } : {}),
        }).select(excludeFields).lean()
      : [];

    profiles = await processUserImages(profiles, req.user.ref_no, userRole);
    const profileMap = new Map(profiles.map(p => [p.registration_no, p]));

    const connections = acceptedConnections.map(connection => {
      const isSender = connection.sender === userId;
      const otherUserId = isSender ? connection.recipient : connection.sender;

      return {
        ...connection,
        profile: profileMap.get(otherUserId) || null,
        direction: isSender ? 'sent' : 'received',
        connectionDate: connection.updatedAt
      };
    });

    res.status(200).json({
      success: true,
      content: connections,
      currentPage: page,
      pageSize: pageSize,
      totalRecords: totalRecords
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching connections",
      error: error.message
    });
  }
});



const getInteractionSets = asyncHandler(async (req, res) => {
  try {
    const { registrationNo } = req.params;
    const regNo = String(registrationNo || "").trim();
    const viewerRole = req.user?.user_role || "FreeUser";
    const loggedInUserId = req.user?.ref_no || regNo;

    if (!regNo) {
      return res.status(400).json({
        success: false,
        message: "Registration number is required",
      });
    }

    // Single indexed query for all pending & accepted interactions involving this user
    const interactions = await Interest.find({
      $or: [
        { sender: regNo, status: { $in: ["pending", "accepted"] } },
        { recipient: regNo, status: { $in: ["pending", "accepted"] } },
      ],
    })
      .select({ sender: 1, recipient: 1, status: 1, createdAt: 1, _id: 1 })
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const receivedSenderIds = new Set();
    const sentRecipientIds = new Set();
    const connectedIds = new Set();
    const topPendingReceived = [];

    for (const item of interactions) {
      const sender = String(item.sender || "").trim();
      const recipient = String(item.recipient || "").trim();
      if (!sender || !recipient) continue;

      if (item.status === "accepted") {
        const other = sender === regNo ? recipient : sender;
        if (other && other !== regNo) connectedIds.add(other);
      } else if (item.status === "pending") {
        if (recipient === regNo && sender !== regNo) {
          if (!receivedSenderIds.has(sender)) {
            receivedSenderIds.add(sender);
            if (topPendingReceived.length < 3) {
              topPendingReceived.push({ sender, interestId: item._id });
            }
          }
        } else if (sender === regNo && recipient !== regNo) {
          sentRecipientIds.add(recipient);
        }
      }
    }

    // Fetch minimal profiles ONLY for up to 3 preview cards instead of 600 full profile joins
    let receivedProfiles = [];
    if (topPendingReceived.length > 0) {
      const topIds = topPendingReceived.map((x) => x.sender);
      const casteFilter = getCasteFilter(req);
      let miniProfiles = await Profile.find({
        registration_no: { $in: topIds },
        ...(casteFilter ? { caste: casteFilter } : {}),
      })
        .select({
          registration_no: 1,
          ref_no: 1,
          full_name: 1,
          fullname: 1,
          first_name: 1,
          last_name: 1,
          city: 1,
          state: 1,
          occupation: 1,
          image: 1,
          images: 1,
          image_verification: 1,
          secure_image: 1,
          age: 1,
          date_of_birth: 1,
          type_of_user: 1,
          user_role: 1,
        })
        .lean();

      miniProfiles = await processUserImages(miniProfiles, loggedInUserId, viewerRole);
      const mapByReg = new Map(miniProfiles.map((p) => [p.registration_no, p]));
      receivedProfiles = topPendingReceived
        .map(({ sender, interestId }) => {
          const p = mapByReg.get(sender);
          return p ? { ...p, _interestId: interestId } : null;
        })
        .filter(Boolean);
    }

    return res.status(200).json({
      success: true,
      data: {
        receivedSenderIds: Array.from(receivedSenderIds),
        sentRecipientIds: Array.from(sentRecipientIds),
        connectedIds: Array.from(connectedIds),
        receivedTotalRecords: receivedSenderIds.size,
        receivedProfiles,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching interaction sets",
      error: error.message,
    });
  }
});

module.exports = {
  expressInterest,
  getSentInterests,
  getInterestStatus,
  updateInterestStatus,
  getReceivedInterests,
  getAcceptedInterests,
  cancelInterestRequest,
  getInterestCounts,
  getAcceptedConnections,
  getInteractionSets
};