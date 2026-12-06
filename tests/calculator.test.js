import test from "node:test";
import assert from "node:assert/strict";
import {calculatePlan,lensesNeeded,addMonths} from "../calculator.js";
import {affordableBoxes} from "../fsa.js";
const base={schedule:"daily",horizon:365,daysPerWeek:7,odPack:90,osPack:90,odPrice:null,osPrice:null};
test("365-day full year differs from a 360-day comparison",()=>{
  assert.equal(calculatePlan(base).odBoxes,5);
  assert.equal(calculatePlan({...base,horizon:360}).odBoxes,4);
});
test("OD and OS round separately with different packs",()=>{
  const p=calculatePlan({...base,osPack:30});
  assert.deepEqual([p.odBoxes,p.osBoxes,p.totalBoxes],[5,13,18]);
});
test("identical prescriptions can pool complete boxes",()=>{
  const p=calculatePlan({...base,samePrescription:true,odPrice:75,osPrice:75,start:"2026-01-01"});
  assert.deepEqual([p.odBoxes,p.osBoxes,p.totalBoxes,p.totalCost],[5,5,9,675]);
  assert.throws(()=>calculatePlan({...base,samePrescription:true,osPack:30}),/same pack size/);
});
test("partial weekly wear is a stated daily-lens estimate",()=>{
  assert.equal(lensesNeeded("daily",365,5),261);
  assert.equal(calculatePlan({...base,daysPerWeek:5}).odBoxes,3);
});
test("biweekly replacement stays calendar-based",()=>{
  assert.equal(lensesNeeded("biweekly",365,1),27);
  assert.equal(calculatePlan({...base,schedule:"biweekly",daysPerWeek:1,odPack:6,osPack:6}).totalBoxes,10);
});
test("monthly replacement stays calendar-based with edge dates",()=>{
  assert.equal(lensesNeeded("monthly",365,1),12);
  assert.equal(addMonths("2024-01-31",1),"2024-02-29");
  assert.equal(addMonths("2024-01-31",2),"2024-03-31");
  assert.equal(lensesNeeded("monthly",365,1,"2024-01-31"),12);
  assert.equal(calculatePlan({...base,schedule:"monthly",daysPerWeek:1,odPack:6,osPack:6}).totalBoxes,4);
});
test("four-week and 30-day schedules do not borrow calendar-month counts",()=>{
  assert.equal(lensesNeeded("fourweek",365,1),14);
  assert.equal(lensesNeeded("thirtyday",365,1),13);
  assert.equal(calculatePlan({...base,schedule:"fourweek",odPack:6,osPack:6}).totalBoxes,6);
  assert.equal(calculatePlan({...base,schedule:"thirtyday",odPack:6,osPack:6}).totalBoxes,6);
  const plan=calculatePlan({...base,schedule:"fourweek",odPack:6,osPack:6,start:"2026-01-01"});
  assert.equal(plan.depletion,"2027-05-20");
});
test("purchase cost and reorder date use whole boxes",()=>{
  const p=calculatePlan({...base,odPrice:75,osPrice:80,start:"2026-01-01",leadDays:14});
  assert.equal(p.totalCost,775);
  assert.equal(p.depletion,"2027-03-27");
  assert.equal(p.reorder,"2027-03-13");
});
test("invalid and incomplete prices are rejected",()=>{
  assert.throws(()=>calculatePlan({...base,odPrice:75}),/both eyes/);
  assert.throws(()=>calculatePlan({...base,odPack:0}),/pack size/);
  assert.throws(()=>calculatePlan({...base,osPrice:-1}),/nonnegative/);
});
test("FSA estimate rounds to whole boxes in cents",()=>{
  assert.equal(affordableBoxes(300,75),4);
  assert.equal(affordableBoxes(299.99,75),3);
  assert.throws(()=>affordableBoxes(100,0),/greater than zero/);
});
