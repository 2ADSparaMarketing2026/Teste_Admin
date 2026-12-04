// URL do Worker Cloudflare (preencheremos na próxima etapa).
const API = "https://SEU-WORKER.workers.dev";
const DEMO_MODE = true; // permanece em demonstração até conectarmos o Worker.

const $=id=>document.getElementById(id),money=n=>Number(n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const seedProducts=[
{id:101,kind:"product",name:"Bolo de chocolate com morangos",description:"Bolo artesanal",category:"Bolos",price:79.9,stock:8,active:true,offer:false,offerPrice:null,image:"",emoji:"🎂"},
{id:102,kind:"product",name:"Brigadeiro gourmet",description:"Caixa com seis unidades",category:"Doces",price:24,stock:30,active:true,offer:true,offerPrice:20,image:"",emoji:"🍫"},
{id:103,kind:"product",name:"Cupcake de baunilha",description:"Unidade",category:"Doces",price:12,stock:20,active:true,offer:false,offerPrice:null,image:"",emoji:"🧁"},
{id:104,kind:"product",name:"Sobremesa no pote",description:"Pote individual",category:"Sobremesas",price:16,stock:14,active:true,offer:false,offerPrice:null,image:"",emoji:"🍨"}];
const seedIngredients=[
{id:201,kind:"ingredient",name:"Ovos",description:"Ovos para produção",category:"Ingredientes",price:18.9,stock:4,packName:"cartela",packQty:30,baseUnit:"ovos",stockUnit:"cartela",active:true,offer:false,image:"",emoji:"🥚"},
{id:202,kind:"ingredient",name:"Farinha de trigo",description:"Farinha tradicional",category:"Ingredientes",price:22.5,stock:6,packName:"saco",packQty:5,baseUnit:"kg",stockUnit:"saco",active:true,offer:false,image:"",emoji:"🌾"},
{id:203,kind:"ingredient",name:"Chocolate em pó",description:"Chocolate para receitas",category:"Ingredientes",price:31,stock:3,packName:"pacote",packQty:1,baseUnit:"kg",stockUnit:"pacote",active:true,offer:false,image:"",emoji:"🍫"}];
let products=JSON.parse(localStorage.getItem("ds_products")||"null")||seedProducts;
let ingredients=JSON.parse(localStorage.getItem("ds_ingredients")||"null")||seedIngredients;
let movements=JSON.parse(localStorage.getItem("ds_movements")||"[]");
let currentImage="";
function save(){localStorage.setItem("ds_products",JSON.stringify(products));localStorage.setItem("ds_ingredients",JSON.stringify(ingredients));localStorage.setItem("ds_movements",JSON.stringify(movements));render()}
function switchView(name){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$("view-"+name).classList.add("active");document.querySelectorAll("[data-view]").forEach(a=>a.classList.toggle("active",a.dataset.view===name));const labels={dashboard:"Visão geral",produtos:"Produtos finais",ingredientes:"Matérias-primas",pedidos:"Pedidos",clientes:"Clientes",relatorios:"Relatórios"};$("viewTitle").textContent=labels[name];}
document.querySelectorAll("[data-view]").forEach(a=>a.onclick=e=>{e.preventDefault();switchView(a.dataset.view)});
function stockLabel(x){return `${x.stock} ${x.stockUnit||"un."}`}
function renderTables(){
$("productsRows").innerHTML=products.map(p=>`<tr><td><div class="item-name"><div class="thumb">${p.image?`<img src="${p.image}" style="width:100%;height:100%;object-fit:cover;border-radius:9px">`:p.emoji||"🍰"}</div><b>${p.name}</b></div></td><td>${p.category}</td><td>${money(p.price)}</td><td>${p.offer&&p.offerPrice?`<span class="pill">${money(p.offerPrice)}</span>`:"—"}</td><td>${p.stock} un.</td><td>${p.active?"Ativo":"Inativo"}</td><td><button class="action" data-edit="product" data-id="${p.id}">Editar</button> <button class="action danger" data-delete="product" data-id="${p.id}">×</button></td></tr>`).join("");
$("ingredientsRows").innerHTML=ingredients.map(p=>`<tr><td><div class="item-name"><div class="thumb">${p.emoji||"🌾"}</div><b>${p.name}</b></div></td><td>${p.packName||p.stockUnit}</td><td>${p.packQty||1} ${p.baseUnit||""}</td><td>${money(p.price)}</td><td>${stockLabel(p)}</td><td><button class="action" data-edit="ingredient" data-id="${p.id}">Editar</button> <button class="action danger" data-delete="ingredient" data-id="${p.id}">×</button></td></tr>`).join("");
}
function renderDashboard(){
$("kProducts").textContent=products.filter(p=>p.active).length;$("kIngredients").textContent=ingredients.length;
$("kStock").textContent=[...products,...ingredients].reduce((s,x)=>s+Number(x.stock),0);
$("kMoves").textContent=movements.length;
const totalI=ingredients.reduce((s,x)=>s+Number(x.stock),0),totalP=products.reduce((s,x)=>s+Number(x.stock),0),sum=totalI+totalP,pct=sum?Math.round(totalI/sum*100):0;
$("stockDonut").style.background=`conic-gradient(#31c8e5 0 ${pct}%,#ed799c ${pct}% 100%)`;
$("donutPercent").textContent=pct+"%";$("donutIngredients").textContent=totalI;$("donutProducts").textContent=totalP;
const last=movements.slice(-7);const max=Math.max(1,...last.map(m=>m.qty));
$("movementChart").innerHTML=last.length?last.map(m=>`<div class="bar-group"><div class="bar ${m.type==="saida"?"out":""}" style="height:${Math.max(8,m.qty/max*100)}%" title="${m.type}: ${m.qty}"></div><span class="bar-label">${new Date(m.date).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}</span></div>`).join(""):'<p class="muted">Sem movimentações registradas ainda.</p>';
const all=[...ingredients,...products];$("lowStock").innerHTML=all.filter(x=>Number(x.stock)<=3).map(x=>`<p class="between"><span>${x.name}</span><b>${stockLabel(x)}</b></p>`).join("")||'<p class="muted">Nenhum item com estoque baixo.</p>';
$("popularList").innerHTML=products.slice().sort((a,b)=>a.name.localeCompare(b.name)).slice(0,4).map(x=>`<p class="between"><span>${x.name}</span><b>${x.stock} un.</b></p>`).join("")||'<p class="muted">Cadastre produtos para começar.</p>';
$("ingredientValue").textContent=money(ingredients.reduce((s,x)=>s+x.price*x.stock,0));$("productValue").textContent=money(products.reduce((s,x)=>s+x.price*x.stock,0));
}
function renderCustomers(){const users=JSON.parse(localStorage.getItem("ds_customers")||"[]");$("customersRows").innerHTML=users.map(c=>`<tr><td>${c.name}</td><td>${c.email}</td><td>${c.phone}</td><td>${new Date(c.createdAt).toLocaleDateString("pt-BR")}</td></tr>`).join("")||'<tr><td colspan="4">Nenhum cadastro local disponível.</td></tr>'}
function render(){renderTables();renderDashboard();renderCustomers()}
function openEditor(kind,item=null){const f=$("itemForm");f.reset();currentImage=item?.image||"";f.elements.kind.value=kind;f.elements.id.value=item?.id||"";$("formTitle").textContent=(item?"Editar ":"Cadastrar ")+(kind==="ingredient"?"matéria-prima":"produto final");$("ingredientFields").classList.toggle("hidden",kind!=="ingredient");$("offerFields").classList.toggle("hidden",!item?.offer);$("offerToggle").checked=!!item?.offer;f.elements.active.checked=item?.active!==false;
["name","description","category","price","stock","packName","packQty","baseUnit","stockUnit","offerPrice"].forEach(k=>{if(f.elements[k]&&item?.[k]!==undefined)f.elements[k].value=item[k]});
$("imagePreview").classList.toggle("hidden",!currentImage);if(currentImage)$("imagePreview").src=currentImage;
$("itemDialog").showModal()}
$("addProduct").onclick=()=>openEditor("product");$("addIngredient").onclick=()=>openEditor("ingredient");$("closeItem").onclick=()=>$("itemDialog").close();
$("offerToggle").onchange=()=>$("offerFields").classList.toggle("hidden",!$("offerToggle").checked);
$("itemForm").elements.imageFile.onchange=e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{currentImage=reader.result;$("imagePreview").src=currentImage;$("imagePreview").classList.remove("hidden")};reader.readAsDataURL(file)};
$("itemForm").onsubmit=e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),kind=d.kind;const item={id:d.id?Number(d.id):Math.max(0,...[...products,...ingredients].map(x=>x.id))+1,kind,name:d.name,description:d.description,category:kind==="ingredient"?"Ingredientes":d.category,price:Number(d.price),stock:Number(d.stock),active:f.elements.active.checked,offer:kind==="product"&&f.elements.offer.checked,offerPrice:f.elements.offer.checked?Number(d.offerPrice):null,image:currentImage,emoji:kind==="ingredient"?"🌾":"🍰"};
if(kind==="ingredient"){item.packName=d.packName||"unidade";item.packQty=Number(d.packQty)||1;item.baseUnit=d.baseUnit||"unidade";item.stockUnit=d.stockUnit||item.packName}else item.stockUnit="un.";
const list=kind==="ingredient"?ingredients:products;const index=list.findIndex(x=>x.id===item.id);index<0?list.push(item):list[index]=item;
if(item.offer&&(!item.offerPrice||item.offerPrice>=item.price)){alert("O preço da oferta deve ser menor que o preço normal.");return}
save();$("itemDialog").close()};
document.addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const list=edit.dataset.edit==="ingredient"?ingredients:products;openEditor(edit.dataset.edit,list.find(x=>x.id===Number(edit.dataset.id)))}if(del){if(!confirm("Deseja remover este item?"))return;const list=del.dataset.delete==="ingredient"?ingredients:products;const i=list.findIndex(x=>x.id===Number(del.dataset.id));if(i>=0)list.splice(i,1);save()}});
render();
