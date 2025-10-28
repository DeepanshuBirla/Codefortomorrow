const mongoose = require("moongoose");
const connectDB = async () => {
  try
{
  await mongoose.connect(ProcessingInstruction.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("MongoDB connected successfully");
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
}
module.exports = connectDB