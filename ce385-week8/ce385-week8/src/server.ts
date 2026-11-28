
import "dotenv/config";
import { app } from "./app.js";

const PORT = Number(process.env.PORT ?? 3000);

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// ปิดเซิร์ฟเวอร์
const shutdown = () => {
  console.log("กำลังปิดเซิร์ฟเวอร์...");
  server.close();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);



