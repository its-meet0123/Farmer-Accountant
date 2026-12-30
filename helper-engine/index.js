require("dotenv").config();
const express = require("express");
const { connectMongoDB } = require("./connection/connect");
const integratedRouter = require("./routes/integrated");
const intShopeRouter = require("./routes/integratedData");
const dateRouter = require("./routes/endDate");
const userRouter = require("./routes/user");
const workerRouter = require("./routes/worker");
const otherExpenseRouter = require("./routes/otherexpense");
const dashBordRouter = require("./routes/dashbord");
const authRouter = require("./routes/auth");
const sessionRouter = require("./routes/session");
const taxRouter = require("./routes/marketTax");
const sessionExpireJob = require("./cronJobs/sessionCron");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { autoCalculationJob } = require("./cronJobs/endDateCron");

const app = express();
const PORT = process.env.PORT || 4001;

const corsOptions = {
  origin: "https://farmer-accoutant.onrender.com",
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "cache-control",
    "pragma",
  ],
};

app.use(cors(corsOptions));

app.use(cookieParser());
app.use(express.json());

connectMongoDB(`${process.env.MONGO_URI}`).then(() =>
  console.log("Connected to MongoDB"),
);

app.get("/health-check", (req, res) => {
  res.status(200).send("Server is Up and Running");
});

sessionExpireJob();
autoCalculationJob();

app.use("/user", userRouter);
app.use("/season", sessionRouter);
app.use("/int", integratedRouter);
app.use("/intshope", intShopeRouter);
app.use("/intdate", dateRouter);
app.use("/worker", workerRouter);
app.use("/other", otherExpenseRouter);
app.use("/dashbord", dashBordRouter);
app.use("/auth", authRouter);
app.use("/market-tax", taxRouter);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on Port ${PORT}`);
});
