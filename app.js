const arabic = n => new Intl.NumberFormat("ar-EG").format(n);
let gameData = null, selectedId = null, turn = 1;
const map = L.map("map", {zoomControl:true}).setView([29.36,30.79], 10);
const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">مساهمو خريطة الشارع المفتوحة</a>'
}).addTo(map);
tiles.on("tileerror",()=>document.getElementById("mapStatus").textContent="تعذر تحميل بعض أجزاء الخريطة. تحقق من اتصال الإنترنت ثم أعد فتح الصفحة.");
tiles.on("load",()=>document.getElementById("mapStatus").textContent="الخريطة جاهزة. اضغط على أي علامة خضراء لعرض المركز.");

const markers = {};
const list = document.getElementById("centerList");
const select = document.getElementById("playerCenter");

function showCenter(id){
  const c = gameData.centers.find(x=>x.id===id); if(!c) return;
  selectedId=id;
  document.getElementById("detailTitle").textContent=c.name;
  document.getElementById("detailDescription").textContent=c.description;
  document.getElementById("detailPopulation").textContent=c.population===null?"غير متاح بعد":arabic(c.population);
  document.getElementById("detailVillages").textContent=arabic(c.villages.length);
  document.getElementById("detailDevelopment").textContent=arabic(c.development)+" / ١٠٠";
  const villageList=document.getElementById("villageList");
  villageList.innerHTML="";
  if(!c.villages.length){
    const p=document.createElement("p");p.className="hint";
    p.textContent="لم تُدرج القرى بعد. ستُضاف الأسماء بعد تدقيق التبعية الإدارية ومصدر البيانات.";
    villageList.appendChild(p);
  } else {
    c.villages.forEach(v=>{const p=document.createElement("p");p.textContent=v.name;villageList.appendChild(p);});
  }
  document.querySelectorAll(".center-item").forEach(b=>b.classList.toggle("active",b.dataset.id===id));
  markers[id]?.openPopup();
}

function render(){
  gameData.centers.forEach(c=>{
    const marker=L.marker([c.lat,c.lng]).addTo(map);
    marker.bindPopup(`<b>${c.name}</b><br>اضغط لعرض بيانات المركز`);
    marker.on("click",()=>showCenter(c.id));
    markers[c.id]=marker;
    const btn=document.createElement("button");
    btn.className="center-item";btn.textContent=c.name;btn.dataset.id=c.id;
    btn.addEventListener("click",()=>{showCenter(c.id);map.flyTo([c.lat,c.lng],12);});
    list.appendChild(btn);
    const option=document.createElement("option");option.value=c.id;option.textContent=c.name;select.appendChild(option);
  });
  select.value=gameData.centers[0].id;
  showCenter(gameData.centers[0].id);
}
select.addEventListener("change",()=>{
  const c=gameData.centers.find(x=>x.id===select.value);
  if(c){showCenter(c.id);map.flyTo([c.lat,c.lng],12);}
});
document.getElementById("fitMap").addEventListener("click",()=>{
  const group=L.featureGroup(Object.values(markers));map.fitBounds(group.getBounds().pad(.25));
});
document.getElementById("nextTurn").addEventListener("click",()=>{
  turn++;document.getElementById("turnLabel").textContent="الدور "+arabic(turn).padStart(2,"٠");
  localStorage.setItem("fayoum_turn",String(turn));
});
fetch("data/fayoum.json").then(r=>{if(!r.ok)throw new Error("تعذر قراءة البيانات");return r.json();})
.then(data=>{
  gameData=data;
  const saved=Number(localStorage.getItem("fayoum_turn")||1);
  turn=Math.max(1,saved);
  document.getElementById("turnLabel").textContent="الدور "+arabic(turn).padStart(2,"٠");
  render();
}).catch(err=>{
  document.getElementById("mapStatus").textContent="حدثت مشكلة في تحميل بيانات اللعبة: "+err.message;
});
