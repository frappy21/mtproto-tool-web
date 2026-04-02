function hexToString(hex){let str="";for(let i=0;i<hex.length;i+=2)str+=String.fromCharCode(parseInt(hex.substr(i,2),16));return str;}
function stringToHex(str){return Array.from(str).map(c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join("");}
function base64ToBytes(base64){let bin=atob(base64.replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(bin,c=>c.charCodeAt(0));}

/* Validation */
function validateFields(s,p,sec){
  let valid=true;
  const serverInput=document.getElementById("server");
  const portInput=document.getElementById("port");
  const secretInput=document.getElementById("secret");
  [serverInput,portInput,secretInput].forEach(i=>i.classList.remove("invalid"));

  if(!s){serverInput.classList.add("invalid"); valid=false;}
  if(!p || isNaN(p) || p<1 || p>65535){portInput.classList.add("invalid"); valid=false;}
  if(!/^[0-9a-fA-F]+$/.test(sec) || sec.length!=32){secretInput.classList.add("invalid"); valid=false;}
  return valid;
}

/* GENERATE */
document.getElementById("generateBtn").addEventListener("click", ()=>{
  let s=document.getElementById("server").value.trim();
  let p=document.getElementById("port").value.trim();
  let sec=document.getElementById("secret").value.trim();
  let d=document.getElementById("domain").value.trim();
  if(!validateFields(s,p,sec)) return;

  let base=`tg://proxy?server=${s}&port=${p}&secret=`;
  let list=[
    {label:"Normal",link: base+sec},
    {label:"Secure (dd)",link: base+"dd"+sec},
    {label:"FakeTLS (hex)",link: base+"ee"+sec+(d?stringToHex(d):"")}
  ];
  let div=document.getElementById("links"); div.innerHTML="";
  list.forEach(item=>{
    let el=document.createElement("div");
    el.className="link";
    el.innerHTML=`<div style="color:#00ff9c;font-size:12px;margin-bottom:4px">${item.label}</div>${item.link}`;
    el.onclick=()=>navigator.clipboard.writeText(item.link);
    div.appendChild(el);
  });
});

/* PARSER */
document.getElementById("parseInput").addEventListener("input", ()=>{
  let val=document.getElementById("parseInput").value.trim();
  if(!val){["o_server","o_port","o_secret","o_type","o_domain"].forEach(id=>document.getElementById(id).innerText=""); return;}
  try{
    let url=new URL(val.replace("tg://","http://"));
    let s=url.searchParams;
    let server=s.get("server"), port=s.get("port"), secret=s.get("secret");
    let type="Normal", domain="-";
    if(secret.startsWith("dd")) type="Secure (dd)";
    else if(secret.startsWith("ee")){type="FakeTLS (hex)"; let hex=secret.slice(2); if(hex.length>32){domain=hexToString(hex.slice(32));}}
    else if(secret.startsWith("7")){type="FakeTLS (base64)"; let bytes=base64ToBytes(secret); if(bytes.length>17){domain=new TextDecoder().decode(bytes.slice(17));}}
    document.getElementById("o_server").innerText=server||"-";
    document.getElementById("o_port").innerText=port||"-";
    document.getElementById("o_secret").innerText=secret||"-";
    document.getElementById("o_type").innerText=type;
    document.getElementById("o_domain").innerText=domain;
  }catch{}
});