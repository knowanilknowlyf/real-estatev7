import app from "./app.js";
import { connectRabbit } from "./rabbit/publish.js";

const PORT = 4000;

const start = async () => {
  await connectRabbit();

  app.listen(PORT, () => {
    console.log(`Auth Service running on port ${PORT}`);
  });
};

start();