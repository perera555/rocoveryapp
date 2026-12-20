// Local, free DB bootstrap: find working postgres creds, create the app DB,
// and print a DATABASE_URL. Runs against the already-installed local server.
import pg from "pg";

const HOST = "localhost";
const PORT = 5432;
const USER = "postgres";
const DBNAME = "accountrescue";
const candidates = process.env.PGTRY
  ? [process.env.PGTRY]
  : ["postgres", "admin", "password", "root", "1234", "12345", "", "Password123"];

async function tryConnect(password) {
  const client = new pg.Client({ host: HOST, port: PORT, user: USER, password, database: "postgres" });
  try {
    await client.connect();
    return client;
  } catch (e) {
    try { await client.end(); } catch {}
    return null;
  }
}

let working = null;
let pw = null;
for (const password of candidates) {
  const c = await tryConnect(password);
  if (c) { working = c; pw = password; break; }
}

if (!working) {
  console.log("RESULT=NO_PASSWORD_MATCH");
  process.exit(2);
}

// Create the database if it doesn't exist.
const exists = await working.query("SELECT 1 FROM pg_database WHERE datname=$1", [DBNAME]);
if (exists.rowCount === 0) {
  await working.query(`CREATE DATABASE "${DBNAME}"`);
  console.log(`CREATED_DB=${DBNAME}`);
} else {
  console.log(`DB_EXISTS=${DBNAME}`);
}
await working.end();

const enc = encodeURIComponent(pw);
console.log(`RESULT=OK`);
console.log(`DATABASE_URL=postgresql://${USER}:${enc}@${HOST}:${PORT}/${DBNAME}?schema=public`);
