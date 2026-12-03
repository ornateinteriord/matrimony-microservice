
const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema({
  news_id: { type: String,  },
  news_details: { type: String,  },
  from_date: { type: String,  },
  to_date: { type: String,},
  news_type: { type: String,  },
  status: { type: String, default: "active" }
}, { timestamps: true, collection: "news_events_tbl" });

NewsSchema.index({ status: 1, createdAt: -1 });
NewsSchema.index({ news_id: -1 });

const NewsModel = mongoose.model("news_events_tbl", NewsSchema);
module.exports = NewsModel;
