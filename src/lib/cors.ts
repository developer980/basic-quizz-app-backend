// import { NextRequest, NextResponse } from "next/server";
// import Cors from "cors";

// // Initialize CORS middleware
// const cors = Cors({
//   origin: "https://your-frontend-domain.com", // Replace with your frontend domain
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// });

// // Helper function to run the middleware
// export function runCors(req: NextRequest, res: NextResponse) {
//   return new Promise((resolve, reject) => {
//     cors(req, res, (result: any) => {
//       if (result instanceof Error) {
//         return reject(result);
//       }
//       return resolve(result);
//     });
//   });
// }
