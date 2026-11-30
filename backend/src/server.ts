import "dotenv/config";
import app from "./app";

const port = Number(process.env.port ?? 4000);

app.listen(port, () => {
  console.log(`Restaurant API running on port ${port}`);
});