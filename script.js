(() => {
const API_URL=window.RSVP_CONFIG?.apiUrl||"", $=id=>document.getElementById(id);
let selectedGuest=null;
function setStatus(node,msg,error=false){node.textContent=msg;node.classList.toggle("error",error)}
function ready(){return API_URL&&!API_URL.includes("PASTE_YOUR")}
function jsonp(params){return new Promise((resolve,reject)=>{
 const cb="rsvpCallback_"+Math.random().toString(36).slice(2),script=document.createElement("script"),url=new URL(API_URL);
 url.searchParams.set("callback",cb);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
 const timer=setTimeout(()=>finish(new Error("Request timed out. Please try again.")),15000);
 function finish(err,data){clearTimeout(timer);delete window[cb];script.remove();err?reject(err):resolve(data)}
 window[cb]=data=>finish(null,data);script.onerror=()=>finish(new Error("Could not connect to the RSVP service."));
 script.src=url.toString();document.body.appendChild(script);
})}
$("searchForm").addEventListener("submit",async e=>{
 e.preventDefault();$("searchResults").innerHTML="";$("rsvpPanel").classList.add("hidden");$("confirmation").classList.add("hidden");selectedGuest=null;
 const q=$("guestSearch").value.trim();if(q.length<2)return setStatus($("searchStatus"),"Please enter at least two letters.",true);
 if(!ready())return setStatus($("searchStatus"),"The RSVP service is not connected yet. Please contact the couple.",true);
 const btn=$("searchButton");btn.disabled=true;btn.textContent="Searching...";setStatus($("searchStatus"),"Looking for your invitation...");
 try{const data=await jsonp({action:"search",q});if(!data.ok)throw Error(data.message||"Search failed.");
 if(!data.guests.length)setStatus($("searchStatus"),"No matching invitation found. Try another spelling or contact the couple.");
 else{setStatus($("searchStatus"),"Please select your name below.");data.guests.forEach(g=>{
 const b=document.createElement("button");b.type="button";b.className="result-button";const n=document.createElement("strong"),s=document.createElement("small");
 n.textContent=g.name;s.textContent=`${g.reservedSeats} reserved seat(s)`;b.append(n,s);b.addEventListener("click",()=>choose(g));$("searchResults").appendChild(b);
 })}}catch(err){setStatus($("searchStatus"),err.message,true)}finally{btn.disabled=false;btn.textContent="Search"}
});
function choose(g){selectedGuest=g;$("guestId").value=g.id;$("guestTitle").textContent="Dear "+g.name;$("seatInfo").textContent=`Your invitation is reserved for ${g.reservedSeats} guest(s).`;
 const select=$("confirmedSeats");select.innerHTML="";for(let i=1;i<=g.reservedSeats;i++){const o=document.createElement("option");o.value=i;o.textContent=`${i} ${i===1?"guest":"guests"}`;select.append(o)}
 document.querySelectorAll('input[name="attendance"]').forEach(r=>r.checked=false);$("seatField").classList.remove("hidden");$("guestMessage").value="";$("rsvpPanel").classList.remove("hidden");$("submitStatus").textContent="";$("rsvpPanel").scrollIntoView({behavior:"smooth",block:"start"});
}
document.querySelectorAll('input[name="attendance"]').forEach(r=>r.addEventListener("change",()=>{$("seatField").classList.toggle("hidden",r.value==="Declined"&&r.checked)}));
$("rsvpForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!selectedGuest)return;const attendance=document.querySelector('input[name="attendance"]:checked')?.value;
 if(!attendance)return setStatus($("submitStatus"),"Please select your response.",true);
 const seats=attendance==="Declined"?0:Number($("confirmedSeats").value),btn=$("submitButton");btn.disabled=true;btn.textContent="Submitting...";setStatus($("submitStatus"),"Saving your response...");
 try{const data=await jsonp({action:"submit",guestId:selectedGuest.id,attendance,confirmedSeats:seats,message:$("guestMessage").value.trim()});
 if(!data.ok)throw Error(data.message||"Could not save your RSVP.");
 $("rsvpPanel").classList.add("hidden");$("searchForm").classList.add("hidden");$("searchResults").innerHTML="";$("searchStatus").textContent="";
 $("confirmationText").textContent=attendance==="Attending"?`Thank you, ${selectedGuest.name}! We recorded ${seats} attending guest(s).`:`Thank you for letting us know, ${selectedGuest.name}. You will be missed.`;
 $("confirmation").classList.remove("hidden");
 // Give guests time to read the thank-you message, then return them to the Canva wedding website.
 setTimeout(() => { window.location.href = "https://lusellestudio.my.canva.site/jerwin-and-revicca"; }, 3000);
 }catch(err){setStatus($("submitStatus"),err.message,true)}finally{btn.disabled=false;btn.textContent="Confirm Attendance"}
});
$("startOver").addEventListener("click",()=>{$("confirmation").classList.add("hidden");$("searchForm").classList.remove("hidden");$("guestSearch").value="";$("guestSearch").focus();selectedGuest=null});
})();
