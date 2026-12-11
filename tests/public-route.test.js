import test from "node:test";
import assert from "node:assert/strict";
import {publicRoute,publicQuery} from "../engine.js";
const collections={figures:[{id:"locke"}],library:[{id:"liberalism"}],states:[{id:"attlee"}]};
test("public links contain only supported language, view and known IDs",()=>{assert.equal(publicQuery({locale:"en",view:"figures",id:"locke"},collections),"lang=en&view=figures&id=locke");assert.equal(publicQuery({locale:"zh-CN",view:"figures",id:"locke"},collections),"lang=zh-CN&view=figures&id=locke");assert.deepEqual(publicRoute(new URLSearchParams("lang=en&view=states&id=attlee"),collections),{locale:"en",view:"states",id:"attlee"});assert.equal(publicQuery({locale:"en",view:"results",id:"locke",score:100,answer:"private"},collections),"lang=en");assert.equal(publicQuery({locale:"xx",view:"figures",id:"<script>"},collections),"view=figures");assert.equal(publicRoute(new URLSearchParams("view=quiz&answers=private&lang=wrong"),collections).view,"home");});
