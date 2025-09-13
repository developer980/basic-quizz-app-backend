import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";

// Load environment variables from the .env file
dotenv.config();

// Initialize the express application
const app: Express = express();

// Define the port the server will run on.
// It's good practice to use an environment variable for the port,
// with a fallback for local development.
const PORT: number = Number(process.env.PORT) || 3000;

console.log(process.env.PORT);

/**
 * @route   GET /
 * @desc    A simple route to check if the server is running.
 * @access  Public
 */
app.get("/", (req: Request, res: Response) => {
  res.send("Hello from the QuizzApp API!");
});

// Start the server and listen for incoming connections
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
