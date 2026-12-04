const NewsModel = require("../../models/news/News");
const { FormatDate } = require("../../utils/DateFormate");

const getAllNews = async (req, res) => {
  try {
    const newsList = await NewsModel.find({}).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: newsList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const addNews = async (req, res) => {
  try {
    const { news_details, from_date, to_date, news_type, status } = req.body || {};
    if (!news_details || !String(news_details).trim()) {
      return res.status(400).json({ success: false, message: "News details are required" });
    }

    const formattedFromDate = from_date ? FormatDate(from_date) : "";
    const formattedToDate = to_date ? FormatDate(to_date) : "";

    const existingNews = await NewsModel.find(
      { news_id: { $regex: /^NEWS\d+$/i } },
      { news_id: 1, _id: 0 }
    ).lean();

    let maxNumber = 0;
    for (const item of existingNews) {
      const match = String(item?.news_id || "").match(/NEWS(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!Number.isNaN(num) && num > maxNumber) {
          maxNumber = num;
        }
      }
    }
    const newNewsId = `NEWS${String(maxNumber + 1).padStart(3, "0")}`;

    const newNews = new NewsModel({
      news_id: newNewsId,
      news_details: String(news_details).trim(),
      from_date: formattedFromDate,
      to_date: formattedToDate,
      news_type: news_type || "General",
      status: status || "active",
    });

    await newNews.save();
    res.status(201).json({
      success: true,
      message: "News added successfully",
      data: newNews,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message }); // Changed to 400 for client errors
  }
};

module.exports = { getAllNews, addNews };
