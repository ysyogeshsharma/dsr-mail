import express from "express";
import path from "path";
import mailPreview from "./routes/mailPreview.js";

const app = express();
const __dirname = path.resolve();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/mail", mailPreview);

app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000/mail/preview");
});
