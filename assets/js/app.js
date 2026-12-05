const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const views = {workspace:$("#workspaceView"),library:$("#libraryView"),study:$("#studyView"),settings:$("#settingsView")};
const labels = {workspace:"AI Workspace",library:"Knowledge Library",study:"Study Studio",settings:"Workspace settings"};
function showView(name){Object.values(views).forEach(v=>v.classList.remove("active-view"));(views[name]||views.workspace).classList.add("active-view");$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("#crumbCurrent").textContent=labels[name]||labels.workspace;$("#sidebar").classList.remove("open");}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-view-link]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.viewLink)));
$("#settingsBtn").addEventListener("click",()=>showView("settings"));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#newChat").addEventListener("click",()=>{showView("workspace");$("#chatThread").innerHTML='<div class="assistant-intro"><div class="assistant-symbol">Y</div><div><b>YAVOX Assistant</b><span>What would you like to work on?</span></div></div>';$("#promptInput").focus();});
$("#refreshSpace").addEventListener("click",e=>{e.currentTarget.textContent="Up to date";setTimeout(()=>e.currentTarget.textContent="Refresh",1200);});
function addMessage(role,text){const el=document.createElement("div");el.className="chat-message";const heading=document.createElement("div");heading.className="role";heading.textContent=role;const p=document.createElement("p");p.textContent=text;el.append(heading,p);$("#chatThread").append(el);el.scrollIntoView({behavior:"smooth",block:"nearest"});}
function sendPrompt(value){const prompt=value.trim();if(!prompt)return;addMessage("YOU",prompt);addMessage("YAVOX PREVIEW","Your message is captured in this interface, but live AI responses are not connected yet. Configure an AI provider in the backend before enabling this feature.");$("#promptInput").value="";}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendPrompt($("#promptInput").value);});
$("#promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chatForm").requestSubmit();}});
$$(".suggestion").forEach(b=>b.addEventListener("click",()=>{showView("workspace");$("#promptInput").value=b.dataset.prompt;$("#promptInput").focus();}));
const dialog=$("#noteDialog");let notes=[];
function renderNotes(){const list=$("#resourceList");list.innerHTML="";notes.forEach((n,i)=>{const card=document.createElement("article");card.className="resource-item";const content=document.createElement("div");const title=document.createElement("b");title.textContent=n.title;const body=document.createElement("p");body.textContent=n.body||"No additional text.";const date=document.createElement("small");date.textContent="Saved in this browser session";content.append(title,body,date);const del=document.createElement("button");del.className="text-button";del.textContent="Remove";del.addEventListener("click",()=>{notes.splice(i,1);renderNotes();});card.append(content,del);list.append(card);});$("#libraryEmpty").style.display=notes.length?"none":"block";}
function openNote(title=""){ $("#noteTitle").value=title;$("#noteBody").value="";dialog.showModal();$("#noteTitle").focus();}
$("#createNote").addEventListener("click",()=>openNote());
$("#addResource").addEventListener("click",()=>openNote());
$("#noteForm").addEventListener("submit",e=>{if(e.submitter?.id==="saveNote"){e.preventDefault();const title=$("#noteTitle").value.trim();if(!title)return;notes.unshift({title,body:$("#noteBody").value.trim()});renderNotes();dialog.close();}});
$("#librarySearch").addEventListener("input",e=>{$$(".resource-item").forEach(item=>item.style.display=item.textContent.toLowerCase().includes(e.target.value.toLowerCase())?"flex":"none");});
$$("[data-study]").forEach(b=>b.addEventListener("click",()=>{const names={revision:"Revision note",flashcards:"Flashcards",quiz:"Knowledge check"};showView("library");openNote(names[b.dataset.study]);}));
renderNotes();