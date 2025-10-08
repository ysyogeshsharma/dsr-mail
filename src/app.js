import express from "express";
import path from "path";
import mailPreview from "./routes/mailPreview.js";

const app = express();
const __dirname = path.resolve();
const port = process.env.PORT || 3000;
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/mail", mailPreview);

app.get("/", (req,res)=> res.send("server is running healthy") );

app.listen(port, () => {
  console.log("✅ Server running ", port);
});
