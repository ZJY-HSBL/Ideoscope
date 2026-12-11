import test from "node:test";
import assert from "node:assert/strict";
import {translate,people,ideologies,statespeople,thinkerProfiles,limitedThinkerProfiles,issueProfiles,portraits} from "../data.js";
test("every reference dossier and model body is available in English",()=>{const fields=[...people.flatMap(p=>[p.name,p.work,p.period,p.region,p.caveat,...p.claims.map(c=>c.summary)]),...ideologies.flatMap(p=>[p.name,p.family,p.period,p.summary,p.caveat]),...statespeople.flatMap(p=>[p.name,p.region,p.era,p.period,p.role,p.context,p.caveat,...p.events.flatMap(e=>[e.date,e.summary])]),...[...thinkerProfiles,...limitedThinkerProfiles,...issueProfiles].flatMap(p=>[p.scope,p.caveat,...p.anchors.map(a=>a.note)].filter(Boolean)),...Object.values(portraits).map(p=>p.note)];for(const x of fields){const t=translate(x,"en");assert.ok(t&& !/\p{Script=Han}/u.test(t),x);assert.equal(translate(x,"zh-CN"),x);}});

import {filterStatespeople} from "../engine.js";
test("English text search finds translated practice without changing source metadata",()=>{const out=filterStatespeople(statespeople,{query:"National Health Service",localize:v=>v+" "+translate(v,"en")});assert.deepEqual(out.map(p=>p.id),["attlee"]);assert.equal(out[0].region,"欧洲")});
