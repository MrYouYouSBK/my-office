// JCSSM HQ directory: configuration only, no live provider claims.
const entries = [
['Reception & Lobby','接待大堂','reception','#64748b'],
['Agent Recreation','休息區','recreation','#f472b6'],
['Collaboration Center','協作中心','collaboration','#14b8a6'],
['Data Center','數據中心','data','#3b82f6'],
['Cybersecurity','資訊安全','security','#ef4444'],
['Finance & Cost','財務成本','finance','#eab308'],
['Knowledge Center','知識中心','knowledge','#8b5cf6'],
['MacD & TRIO','設備管理','devices','#22d3ee'],
['GAI AI Laboratory','助理研發','gai','#38bdf8'],
["God's Eye View",'監控中心','gev','#ef4444'],
['NEXUS Laboratory','產品研發','nexus','#06b6d4'],
['Project Management','項目管理','pm','#c084fc'],
['Alfred Operations','企業營運','alfred','#14b8a6'],
['Dr Eggbot R&D','創新研發','eggbot','#a78bfa'],
['Gemini Intelligence','資料研究','gemini','#60a5fa'],
['Claude Research','深度研究','claude','#f97316'],
['Grok Intelligence','即時情報','grok','#94a3b8'],
['Doubao Creative Studio','豆包創意中心','doubao','#ec4899'],
['CODEX Engineering','軟件工程','codex','#22c55e'],
['YOUMI Executive Office','行政決策中心','youmi','#eab308']
];
export const FLOORS = Object.freeze(entries.map(([name,zh,id,accent],i)=>Object.freeze({floor:i+1,id,name,zh,accent})));
export const getFloor = n => FLOORS.find(f=>f.floor===n);
export const AGENTS = Object.freeze([
['youmi','YOUMI','openai',20],['codex','CODEX','codex',19],['doubao','豆包','doubao',18],['grok','GROK','xai',17],['claude','CLAUDE','anthropic',16],['gemini','GEMINI','google',15],['eggbot','Dr Eggbot','unconfigured',14],['alfred','Alfred','unconfigured',13],['pm','Project Manager','unconfigured',12]
].map(([id,name,provider,floor])=>Object.freeze({id,name,provider,floor,connection:'unverified'})));
