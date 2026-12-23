export const COLORS = ['#8C7BB9','#C87958','#6698BA','#5C9B80','#BA9850','#C37691'];
export type Topic = {id:string; parentId:string|null; text:string; color?:string; bold?:boolean; italic?:boolean; side?:'left'|'right'; style?:'soft'|'line'};
export type MindMap = {format:'mindermap'; schemaVersion:1; title:string; nodes:Topic[]};
export type MapRecord = {id:string; title:string; document:MindMap; version:number; createdAt:string; updatedAt:string};
export type MapSummary = {id:string; title:string; version:number; updatedAt:string; nodeCount:number; preview:{text:string;color:string}[]};
export type Positioned = Topic & {x:number;y:number;width:number;height:number;depth:number;branchColor:string;direction:number;lines:string[]};
export const uid=()=>crypto.randomUUID();
export function newMap(title:string):MindMap {return {format:'mindermap',schemaVersion:1,title:title.trim()||'Mapa sem título',nodes:[{id:uid(),parentId:null,text:title.trim()||'Ideia central'}]};}
export function exampleMap():MindMap {
 const m=newMap('Projeto Aurora');const root=m.nodes[0].id;
 const groups=[['Propósito','Problema que resolvemos','Para quem estamos criando'],['Experiência do usuário','Criar com fluidez','Editar sem distrações','Salvar com confiança'],['Planejamento','Primeira versão','Próximos passos'],['Compartilhar','Imagem para compartilhar','Projeto para continuar']];
 groups.forEach((g,i)=>{const id=uid();m.nodes.push({id,parentId:root,text:g[0],color:COLORS[[1,0,2,3][i]],side:i%2?'right':'left'});g.slice(1).forEach(text=>m.nodes.push({id:uid(),parentId:id,text}));});return m;
}
export function validateMap(value:unknown):MindMap {
 if(!value||typeof value!=='object')throw Error('Escolha um arquivo de projeto .mindermap válido.');
 const m=value as MindMap;
 if(m.format!=='mindermap'||m.schemaVersion!==1)throw Error('Este formato ou versão de projeto não é compatível.');
 if(typeof m.title!=='string'||!m.title.trim()||m.title.length>120)throw Error('O nome do mapa deve ter de 1 a 120 caracteres.');
 if(!Array.isArray(m.nodes)||m.nodes.length<1||m.nodes.length>500)throw Error('O mapa deve conter entre 1 e 500 tópicos.');
 const ids=new Set<string>();let roots=0;
 const nodes=m.nodes.map(n=>{
 if(!n||typeof n.id!=='string'||!n.id||n.id.length>80||ids.has(n.id))throw Error('O projeto contém tópicos inválidos ou repetidos.');ids.add(n.id);
 if(n.parentId===null)roots++; else if(typeof n.parentId!=='string')throw Error('A estrutura do mapa é inválida.');
 if(typeof n.text!=='string'||n.text.length>300||!n.text.trim())throw Error('Cada tópico precisa ter de 1 a 300 caracteres.');
 if(n.color!==undefined&&!/^#[0-9a-fA-F]{6}$/.test(n.color))throw Error('O projeto contém uma cor inválida.');
 if(n.side!==undefined&&!['left','right'].includes(n.side))throw Error('A direção do ramo é inválida.');
 if(n.style!==undefined&&!['soft','line'].includes(n.style))throw Error('O estilo de tópico é inválido.');
 if((n.bold!==undefined&&typeof n.bold!=='boolean')||(n.italic!==undefined&&typeof n.italic!=='boolean'))throw Error('O estilo de texto é inválido.');
 return {id:n.id,parentId:n.parentId,text:n.text,...(n.color?{color:n.color}:{}),...(n.side?{side:n.side}:{}),...(n.style?{style:n.style}:{}),bold:!!n.bold,italic:!!n.italic} as Topic;
 });
 if(roots!==1)throw Error('O mapa deve ter exatamente um tema central.');
 const byId=new Map(nodes.map(n=>[n.id,n]));
 for(const n of nodes){const visited=new Set<string>();let cur:Topic|undefined=n;let depth=0;while(cur){if(visited.has(cur.id)||++depth>32)throw Error('A estrutura contém ciclos ou mais de 32 níveis.');visited.add(cur.id);if(cur.parentId===null)break;cur=byId.get(cur.parentId);if(!cur)throw Error('Um tópico está sem seu ramo de origem.');}}
 return {format:'mindermap',schemaVersion:1,title:m.title.trim(),nodes};
}
export function descendants(nodes:Topic[],id:string):Set<string> {const result=new Set([id]);let changed=true;while(changed){changed=false;for(const n of nodes)if(n.parentId&&result.has(n.parentId)&&!result.has(n.id)){result.add(n.id);changed=true;}}return result;}
function wrap(text:string,width=24):string[]{const words=text.split(/\s+/),lines:string[]=[];let line='';for(const word of words){if(word.length>width){if(line){lines.push(line);line='';}for(let i=0;i<word.length;i+=width)lines.push(word.slice(i,i+width));}else if((line+' '+word).trim().length>width){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);return lines.length?lines:['Ideia'];}
export function layoutMap(map:MindMap):{nodes:Positioned[];bounds:{x:number;y:number;width:number;height:number}} {
 const root=map.nodes.find(n=>n.parentId===null)!;const children=new Map<string,Topic[]>();for(const n of map.nodes){if(n.parentId){const arr=children.get(n.parentId)||[];arr.push(n);children.set(n.parentId,arr);}}
 const sizes=new Map<string,{lines:string[];width:number;height:number}>();
 for(const n of map.nodes){const central=n.id===root.id,lines=wrap(n.text,central?22:26);sizes.set(n.id,{lines,width:Math.max(central?210:110,Math.min(central?290:266,Math.max(...lines.map(l=>l.length))*(central?12:8.5)+36)),height:Math.max(central?76:46,lines.length*(central?28:22)+24)});}
 const spans=new Map<string,number>();function span(id:string):number{if(spans.has(id))return spans.get(id)!;const ch=children.get(id)||[];const val=Math.max(sizes.get(id)!.height+30,ch.reduce((v,c)=>v+span(c.id),0));spans.set(id,val);return val;}
 const out:Positioned[]=[];const rs=sizes.get(root.id)!;out.push({...root,...rs,x:0,y:0,depth:0,branchColor:'#243632',direction:1});
 function place(n:Topic,x:number,y:number,depth:number,direction:number,color:string){const size=sizes.get(n.id)!;const current:Positioned={...n,...size,x,y,depth,direction,branchColor:n.color||color};out.push(current);const ch=children.get(n.id)||[];let top=y-ch.reduce((v,c)=>v+span(c.id),0)/2;for(const child of ch){const cs=sizes.get(child.id)!;place(child,x+direction*(size.width/2+80+cs.width/2),top+span(child.id)/2,depth+1,direction,current.branchColor);top+=span(child.id);}}
 const branches=children.get(root.id)||[];for(const dir of [-1,1]){const side=branches.filter((n,i)=>(n.side?(n.side==='left'?-1:1):(i%2?-1:1))===dir);let top=-side.reduce((v,n)=>v+span(n.id),0)/2;for(const n of side){place(n,dir*(rs.width/2+100+sizes.get(n.id)!.width/2),top+span(n.id)/2,1,dir,n.color||COLORS[branches.indexOf(n)%COLORS.length]);top+=span(n.id);}}
 const minX=Math.min(...out.map(n=>n.x-n.width/2))-70,maxX=Math.max(...out.map(n=>n.x+n.width/2))+70,minY=Math.min(...out.map(n=>n.y-n.height/2))-70,maxY=Math.max(...out.map(n=>n.y+n.height/2))+70;
 return {nodes:out,bounds:{x:minX,y:minY,width:maxX-minX,height:maxY-minY}};
}
export function connectionPath(parent:Positioned,child:Positioned){const d=child.direction;const x1=parent.x+d*parent.width/2,x2=child.x-d*child.width/2;return `M ${x1} ${parent.y} C ${x1+d*55} ${parent.y}, ${x2-d*55} ${child.y}, ${x2} ${child.y}`;}
export function xml(s:string){return s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!));}
export function svgMarkup(map:MindMap,white=true){const {nodes,bounds:b}=layoutMap(map),byId=new Map(nodes.map(n=>[n.id,n]));let body=white?`<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="#ffffff"/>`:'';for(const n of nodes){if(n.parentId)body+=`<path d="${connectionPath(byId.get(n.parentId)!,n)}" fill="none" stroke="${n.branchColor}" stroke-width="${n.depth===1?3:1.8}"/>`;}
 for(const n of nodes){const root=n.depth===0,soft=root||n.style==='soft'||(n.depth===1&&n.style!=='line');if(soft)body+=`<rect x="${n.x-n.width/2}" y="${n.y-n.height/2}" width="${n.width}" height="${n.height}" rx="${root?18:11}" fill="${root?'#243632':n.branchColor+'20'}"/>`;else body+=`<path d="M ${n.x-n.width/2} ${n.y+n.height/2-5} h ${n.width}" stroke="${n.branchColor}" fill="none" stroke-width="1.6"/>`;body+=`<text text-anchor="middle" font-family="Arial,sans-serif" font-size="${root?22:16}" font-weight="${root||n.bold?600:400}" font-style="${n.italic?'italic':'normal'}" fill="${root?'#ffffff':'#243632'}">${n.lines.map((l,i)=>`<tspan x="${n.x}" y="${n.y-(n.lines.length-1)*(root?28:22)/2+i*(root?28:22)+6}">${xml(l)}</tspan>`).join('')}</text>`;}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(b.width)}" height="${Math.ceil(b.height)}" viewBox="${b.x} ${b.y} ${b.width} ${b.height}">${body}</svg>`;
}
