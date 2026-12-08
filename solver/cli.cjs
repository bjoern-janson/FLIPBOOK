"use strict";
const fs=require("node:fs");
const {solve}=require("./core.cjs");
try{
  const arm=process.argv[2]||"A",cap=process.argv[3]===undefined?120000:Number(process.argv[3]);
  const input=JSON.parse(fs.readFileSync(0,"utf8"));
  const r=solve(input,arm,cap);
  console.log(JSON.stringify(r,null,2));
  if(r.valid===false)process.exitCode=2;
}catch(e){console.error(e.message);process.exitCode=2;}
