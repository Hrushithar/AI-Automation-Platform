import "dotenv/config";
import { readFileSync } from "node:fs";
import { applicationDefault, cert, initializeApp } from "firebase-admin/app";

function getCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON));
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return applicationDefault();
  }

  try {
    const localFile = new URL("../serviceAccountKey.json", import.meta.url);
    return cert(JSON.parse(readFileSync(localFile, "utf8")));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return applicationDefault();
  }
}

export const app = initializeApp({ credential: getCredential() });
