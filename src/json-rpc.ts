import { readFileSync } from "node:fs";
import { join } from "node:path";

const auth = readFileSync(join(process.cwd(), "auth.json"), "utf-8");
const { host, database, username, password } = JSON.parse(auth) as {
  host: string;
  database: string;
  username: string;
  password: string;
};

const db = database;
const url = "https://demo3.odoo.com/web/jsonrpc";

// Helper to send JSON-RPC requests
async function jsonRpcCall(method: string, params: any) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params,
      id: Math.floor(Math.random() * 100000),
    }),
  });
  const text = await response.text();
  console.log("Status:", response.status);
  console.log("Body:", text);
  const data = await response.json();
  return data.result;
}

async function main() {
  // Authenticate
  const uid = await jsonRpcCall("call", {
    service: "common",
    method: "login",
    args: [db, username, password],
  });
  console.log("Authenticated UID:", uid);

  // Example: call 'res.partner' search_read
  const partners = await jsonRpcCall("call", {
    service: "object",
    method: "execute_kw",
    args: [
      db,
      uid,
      password,
      "res.partner",
      "search_read",
      [],
      { limit: 5, fields: ["name", "email"] },
    ],
  });
  console.log("Partners:", partners);
}

main().catch(console.error);
