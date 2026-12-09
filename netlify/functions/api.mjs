import serverless from 'serverless-http';
import app from '../../backend/src/index.js';
import { connectDB } from '../../backend/src/config/db.js';

let dbConnected = false;
const serverlessHandler = serverless(app);

export const handler = async (event, context) => {
  if (!dbConnected) {
    dbConnected = await connectDB();
  }
  return serverlessHandler(event, context);
};
