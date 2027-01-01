import {test} from "node:test";
import assert from "node:assert/strict";
import {changeQuantity, removeItem, cartLines, cartSummary, canAdd, formatPrice, type Basket} from "../src/cart.ts";
import {sceneMode, hasWebGL2} from "../src/sceneMode.ts";

test("catalog-priced integer cents; exact, local cart and invalid inputs denied", () => {
  let cart:Basket={};
  cart=changeQuantity(cart,"d1",1); cart=changeQuantity(cart,"d1",1); cart=changeQuantity(cart,"p1",1);
  assert.deepEqual(cartSummary(cart),{count:3,cents:1095});
  assert.equal(formatPrice(cartSummary(cart).cents),"$10.95");
  assert.equal(changeQuantity(cart,"fake",1),cart);
  assert.equal(changeQuantity(cart,"d1",3),cart);
  assert.equal(changeQuantity(cart,"__proto__",1),cart);
  assert.equal(cartLines(cart).length,2);
});
test("per-item and total bounds enforced even repeated action", () => {
  let cart:Basket={}; 
  for(const id of ["d1","d2","d3","d4","d5"]) for(let i=0;i<20;i++) cart=changeQuantity(cart,id,1);
  assert.equal(cartSummary(cart).count,30);
  assert.equal(cart.d1,9); assert.equal(cart.d4,3);
  assert.equal(canAdd(cart,"d4"),false);
  assert.equal(canAdd(cart,"d5"),false);
  cart=changeQuantity(cart,"d4",-1);
  assert.equal(cartSummary(cart).count,29);
  assert.equal(canAdd(cart,"d5"),true);
});
test("remove and decrement never create negatives or phantom rows", () => {
  const first=changeQuantity({}, "p1",1);
  assert.deepEqual(changeQuantity(first,"p1",-1),{});
  assert.deepEqual(removeItem(first,"p1"),{});
  assert.deepEqual(changeQuantity({},"p1",-1),{});
  assert.deepEqual(cartLines({fake:100,d1:-1,d2:100,d3:1.2}),[]);
});
test("static and failed modes never require WebGL", () => {
  assert.equal(sceneMode(true,false,true,false),"static");
  assert.equal(sceneMode(false,true,true,false),"static");
  assert.equal(sceneMode(false,false,false,false),"unavailable");
  assert.equal(sceneMode(false,false,true,true),"unavailable");
  assert.equal(sceneMode(false,false,true,false),"interactive");
});
test("temporary WebGL probe is released or returns false", () => {
  let released=false;
  assert.equal(hasWebGL2({createElement:()=>({getContext:()=>({getExtension:()=>({loseContext:()=>{released=true}})})})} as any),true);
  assert.equal(released,true);
  assert.equal(hasWebGL2({createElement:()=>({getContext:()=>null})} as any),false);
  assert.equal(hasWebGL2({createElement:()=>{throw Error("blocked")}} as any),false);
});

test("active source has no remote asset URLs, provider-secret injection or checkout path", async () => {
  const { readFile, readdir } = await import("node:fs/promises");
  const walk = async (dir: URL): Promise<string[]> => {
    const entries = await readdir(dir, { withFileTypes: true });
    return (await Promise.all(entries.map(async entry => {
      const url = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
      return entry.isDirectory() ? walk(url) : [await readFile(url, "utf8")];
    }))).flat();
  };
  const source = (await walk(new URL("../src/", import.meta.url))).join("\n");
  const config = await readFile(new URL("../vite.config.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /https?:\/\/|Order Placed|Checkout Now|useTexture\(/);
  assert.doesNotMatch(config, /GEMINI_API_KEY|loadEnv/);
});
