import {rapidClient} from '../js/client.mjs';
const client=rapidClient({host:process.env.RAPIDAPI_HOST,apiKey:process.env.RAPIDAPI_KEY});
const result=await client.prepare({html:'<main><h1>Fictional product manual</h1><p>Replace this with HTML you may process.</p></main>',chunkSize:512,overlap:64});
console.log(JSON.stringify({documentId:result.sha256,records:result.chunks.map(c=>({id:result.sha256+':'+c.index,text:c.text,untrusted:true}))},null,2));
