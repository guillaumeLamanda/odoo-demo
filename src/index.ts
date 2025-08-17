import { XmlRpcClient } from "@foxglove/xmlrpc";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type StartReturns = {
  host: string;
  database: string;
  user: string;
  password: string;
};

async function start(): Promise<StartReturns> {
  const authFile = join(process.cwd(), "auth.json");
  if (existsSync(authFile)) {
    console.log("Using existing auth.json");
    return JSON.parse(readFileSync(authFile, "utf-8")) as StartReturns;
  }

  const c = new XmlRpcClient("https://demo.odoo.com/start");
  const res = await c.methodCall("start");
  writeFileSync(join(process.cwd(), "auth.json"), JSON.stringify(res));
  return res as StartReturns;
}

async function main() {
  // works great
  const { user, password, host, database } = await start();

  console.log(
    `Starting Odoo with user: ${user}, password: ${password}, host: ${host}, database: ${database}`,
  );
  const url = new URL(host);
  url.pathname = `xmlrpc/2/common`;
  console.log(url);
  const common = new XmlRpcClient(url.toString());
  console.log(common.url); // https://demo3.odoo.com/xmlrpc/2/common
  // fails with 404
  // const uid = await common.methodCall("version", []);
  // console.log(uid);
  const res = await common.methodCall("authenticate", [
    database,
    user,
    password,
    {},
  ]);
  console.log(res);
}

await main();
