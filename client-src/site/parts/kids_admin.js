// =====================================================================
// THE CHILDREN'S SHOP — admin
//   1. small form helpers      2. pictures           3. homepage editor (slider, sections, ages, colours, words…)
//   4. categories, pages       5. visitors           6. security            7. start
// The homepage editor works on a copy. Visitors see nothing until "Save" is pressed.
// =====================================================================

// ---------- 1. form helpers (data-k = where the value lives in the copy) ----------
var KD = null, KB = null, KSAV = 0, KNOTE = {}, kTab = "slider", kOpen = {}, kWordQ = "", kDev = "m", kAt = "";
var kGet = function(path){ return path.split(".").reduce(function(o, k){ return o == null ? undefined : o[k]; }, KD); };
var kSet = function(path, v){ var ks = path.split("."), o = KD; for(var i = 0; i < ks.length - 1; i++){ if(o[ks[i]] == null || typeof o[ks[i]] !== "object") o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; };
var bi0 = function(b, e){ return {bn:b || "", en:e || ""}; };
var kHint = function(x){ return x ? '<span class="khint">'+x+'</span>' : ''; };
var kDirty = function(){ return !!KD && JSON.stringify(KD) !== JSON.stringify(KB); };
function kIn(label, path, o){ o = o || {}; var v = kGet(path); return '<label class="fld">'+esc(label)+kHint(o.hint)+'<input type="'+(o.type || "text")+'" data-k="'+path+'"'+(o.type === "number" ? ' data-n="1" min="'+(o.min || 0)+'" max="'+(o.max || 1000000)+'" step="'+(o.step || 1)+'"' : '')+' maxlength="'+(o.len || 300)+'" value="'+esc(v == null ? "" : v)+'"'+(o.ph ? ' placeholder="'+esc(o.ph)+'"' : '')+'></label>'; }
function kArea(label, path, o){ o = o || {}; return '<label class="fld">'+esc(label)+kHint(o.hint)+'<textarea data-k="'+path+'" rows="'+(o.rows || 3)+'">'+esc(kGet(path) || "")+'</textarea></label>'; }
function kTwo(label, path, o){ o = o || {}; var f = o.area ? kArea : kIn; return (o.hint ? '<p class="khint top">'+o.hint+'</p>' : '')+'<div class="two">'+f(label + " · বাংলা", path + ".bn", {rows:o.rows})+f(label + " · English", path + ".en", {rows:o.rows})+'</div>'; }
function kSw(label, path, def){ var v = kGet(path); return '<label class="sw2"><input type="checkbox" data-k="'+path+'"'+((v === undefined ? def : v) ? ' checked' : '')+'><i></i>'+esc(label)+'</label>'; }
function kSel(label, path, opts, o){ var v = kGet(path); return '<label class="fld">'+esc(label)+kHint((o || {}).hint)+'<select data-k="'+path+'"'+((o || {}).redraw ? ' data-redraw' : '')+'>'+opts.map(function(x){ return '<option value="'+esc(x[0])+'"'+(String(v == null ? "" : v) === String(x[0]) ? ' selected' : '')+'>'+esc(x[1])+'</option>'; }).join("")+'</select></label>'; }
var kLinks = function(){ return [["all","সব নতুন পণ্য · All products"],["sale","অফারের পণ্য · Offers"]].concat(CATS.map(function(c){ return [c.id, c.bn + " · " + c.en]; })); };
var kProds = function(){ return [["","— পণ্য বাছুন —"]].concat(P.filter(function(p){ return p.status !== "archived"; }).map(function(p){ return [p.id, (p.bn || p.en) + " · ৳" + price(p) + (p.status === "active" ? "" : " (draft)")]; })); };
var kBgs = function(){ return ["cocoa","rose","slate","sage"].map(function(k){ return [k, SBG[k].label]; }); };
/** A picture field. rw × rh is the size to upload; a very different shape gets a friendly warning. */
function kImg(label, path, rw, rh, more, o){
  o = o || {}; var v = kGet(path) || "";
  return '<div class="kimg"><div class="fld">'+esc(label)+'</div><p class="khint">'+ic("image")+'<span>মাপ: <b>'+rw+' × '+rh+' পিক্সেল</b> (চওড়া × উঁচু)। '+(more || "")+'</span></p><div class="imgrow"><span class="pv'+(o.contain ? ' contain' : '')+'" style="aspect-ratio:'+rw+'/'+rh+(v ? ';background-image:url(\''+esc(I(v))+'\')' : '')+'">'+(v ? '' : ic("image"))+'</span><span class="kbtns"><label class="up-btn">'+ic("upload")+(v ? 'ছবি বদলান' : 'ছবি দিন')+'<input type="file" accept="image/*" data-kimg="'+path+'" data-rw="'+rw+'" data-rh="'+rh+'"'+(o.png ? ' data-png="1"' : '')+'></label>'
    + (v ? '<button type="button" class="lnkbtn" data-ka="noimg" data-p="'+path+'">'+ic("trash")+'ছবি সরান</button>' : '')+'</span></div>'+(KNOTE[path] ? '<p class="kwarn">'+ic("info")+esc(KNOTE[path])+'</p>' : '')+'</div>';
}
function kVid(path){ var v = kGet(path) || "", ok = !v || parseVideo(v); return '<label class="fld">ভিডিওর লিংক (না দিলেও চলবে)'+kHint('YouTube বা Facebook-এর ভিডিও খুলে লিংকটা কপি করে এখানে দিন।')+'<input type="text" data-k="'+path+'" data-vid="1" value="'+esc(v)+'" placeholder="https://www.youtube.com/watch?v=…"></label>'+(ok ? '' : '<p class="kwarn">'+ic("info")+'এই লিংকে ভিডিও পাওয়া যাচ্ছে না।</p>'); }
function kTools(list, i, n, extra){ return (extra || '')+'<button type="button" class="mini" data-ka="mv" data-p="'+list+'" data-i="'+i+'" data-d="-1"'+(i ? '' : ' disabled')+' aria-label="উপরে নিন" title="উপরে নিন">'+ic("up2")+'</button><button type="button" class="mini" data-ka="mv" data-p="'+list+'" data-i="'+i+'" data-d="1"'+(i < n - 1 ? '' : ' disabled')+' aria-label="নিচে নিন" title="নিচে নিন">'+ic("down2")+'</button><button type="button" class="mini danger" data-ka="rm" data-p="'+list+'" data-i="'+i+'" aria-label="মুছুন" title="মুছুন">'+ic("trash")+'</button>'; }
/** One folding row: small picture, name, on/off, order, delete. */
function kRow(id, o){
  var open = !!kOpen[id];
  return '<div class="blk krow'+(o.on === false ? ' off' : '')+(open ? ' open' : '')+'" data-row="'+id+'"><div class="krh"><button type="button" class="krt" data-ka="open" data-id="'+id+'" aria-expanded="'+open+'">'+(o.th !== undefined ? '<span class="krth" style="'+(o.bg ? 'background:'+esc(o.bg) : '')+'">'+(o.th ? '<img src="'+esc(I(o.th))+'" alt="">' : o.ic ? ic(o.ic) : '')+'</span>' : '')+'<span class="krn"><b>'+esc(o.t)+'</b><small>'+esc(o.s || "")+'</small></span></button>'
    + (o.sw ? '<label class="sw2" title="দেখাবে কি না"><input type="checkbox" data-k="'+o.sw+'" data-redraw'+(o.on !== false ? ' checked' : '')+' aria-label="দেখাবে কি না"><i></i></label>' : '') + '<span class="krx">'+(o.tools || '')+'<button type="button" class="mini kedit" data-ka="open" data-id="'+id+'" aria-label="খুলে বদলান" title="খুলে বদলান">'+ic(open ? "x" : "edit")+'</button></span></div>'
    + (open ? '<div class="krb">'+o.body()+'</div>' : '') + '</div>';
}
var kCard = function(title, sub, inner){ return '<div class="blk"><div class="blk-h"><b>'+esc(title)+'</b></div>'+(sub ? '<p class="khint top">'+sub+'</p>' : '')+inner+'</div>'; };
var kAdd = function(act, label, cls){ return '<button type="button" class="btn '+(cls || "b-out")+' sm" data-ka="'+act+'">'+ic("plus")+esc(label)+'</button>'; };
var newId = function(p){ return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };

// ---------- 2. pictures: one upload makes three sizes, so phones download a small one ----------
function shrink(src, w, h, W){
  var s = Math.min(1, W / w), cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(h * s)), cur = src, x = w, y = h;
  // halving step by step keeps fabric detail sharper than one big jump
  while(x / 2 > cw){ var c1 = document.createElement("canvas"); x = Math.round(x / 2); y = Math.round(y / 2); c1.width = x; c1.height = y; c1.getContext("2d").drawImage(cur, 0, 0, x, y); cur = c1; }
  var c = document.createElement("canvas"); c.width = cw; c.height = ch; var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, cw, ch); return c;
}
function encode(c, clear, q){ var f = imgFormat(clear); return c.toDataURL(f, f === "image/png" ? undefined : q); }
function sizesOf(im, clear){
  return [480, 960, 1600].filter(function(w){ return w < im.naturalWidth || w === 480; }).map(function(w){ return {w:w, data:encode(shrink(im, im.naturalWidth, im.naturalHeight, w), clear, .8)}; })
    .filter(function(x){ return x.data.length < 11e5; });
}
function readImg(file, maxW, cb){
  if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){ toast("এই ফাইলটা দেওয়া যাবে না", "JPG, PNG বা WebP ছবি দিন"); return; }
  if(file.size > 40 * 1048576){ toast("ছবিটা অনেক বড়", "৪০ MB-এর কম দিন"); return; }
  var u = URL.createObjectURL(file), im = new Image();
  im.onerror = function(){ URL.revokeObjectURL(u); toast("ছবিটা খোলা গেল না", "অন্য একটা ছবি দিন"); };
  im.onload = function(){
    var clear = file.type !== "image/jpeg", w = im.naturalWidth, h = im.naturalHeight, W = Math.min(1920, Math.max(maxW, 1000)), q = .86, data;
    do { data = encode(shrink(im, w, h, W), clear, q); q -= .1; if(imgFormat(clear) === "image/png") W = Math.round(W * .75); } while(data.length > 24e5 && q > .4);
    var sizes = file.type === "image/gif" ? [] : sizesOf(im, clear), tot = data.length;
    sizes = sizes.filter(function(x){ tot += x.data.length; return tot < 44e5; });
    URL.revokeObjectURL(u); toast("ছবি আপলোড হচ্ছে…", file.name);
    api("POST", "/api/admin/media", {data:data, sizes:sizes}).then(function(r){ cb(r.url, w, h); toast("ছবি আপলোড হয়েছে", file.name); }, function(e){ toast("ছবি আপলোড হয়নি", errText(e)); });
  };
  im.src = u;
}
// pictures uploaded before this version get their small copies quietly, one at a time
function fillSizes(){
  if(!canDo("site", true) && !canDo("products", true)) return;
  api("GET", "/api/admin/media/todo").then(function(r){
    var ids = r.ids || [], next = function(){
      var id = ids.shift(); if(!id || !A.logged) return;
      var im = new Image();
      im.onload = function(){ try{ api("POST", "/api/admin/media/" + id + "/sizes", {sizes:sizesOf(im, true)}).then(function(){ setTimeout(next, 500); }, function(){}); }catch(x){} };
      im.onerror = next; im.src = "/m/" + id;
    };
    next();
  }, function(){});
}

// ---------- 3. homepage editor ----------
var KTABS = [["slider","স্লাইডার","Slider"],["sections","সেকশন","Sections"],["ages","বয়স ও সাইজ","Ages"],["look","রং ও চেহারা","Colours"],["top","ঘোষণা ও ডেলিভারি","Top bar"],["words","ছোট লেখা","Words"],["back","আগের অবস্থা","History"]];
var KTYPE = {
  ages:["বয়সের বোতাম","users","বয়স চাপলে সেই সাইজের পণ্য দেখায়"], line:["দড়িতে ঝোলানো জামা","tag","স্ক্রল করলে জামাগুলো পাশে সরে"], rail:["হ্যাঙ্গারের সারি","bag","হ্যাঙ্গারে ঝোলানো বাছাই পণ্য"],
  cats:["ক্যাটাগরি","grid","ক্যাটাগরির ছবি ও নাম"], grid:["সব পণ্য","layers","সব পণ্যের তালিকা ও ফিল্টার"], promos:["ছোট ব্যানার","image","পাশাপাশি ছোট ব্যানার"],
  close:["কাছ থেকে দেখুন","eye","পুরো ছবি আর কাছের ছবি পাশাপাশি"], look:["একসাথে সাজান","plus","ছবির উপর পণ্যের চিহ্ন"], fit:["সাইজ মেলানো","ruler","উচ্চতা দিলে সাইজ বলে"],
  cols:["তথ্যের কলাম","list","পাশাপাশি ছোট ছোট লেখা"], faq:["সাধারণ প্রশ্ন","info","প্রশ্ন আর উত্তর"], trust:["সুবিধার সারি","check","ডেলিভারি, ক্যাশ অন ডেলিভারি ইত্যাদি"], news:["ইমেইল নেওয়ার ঘর","mail","নতুন খবরের জন্য ইমেইল"],
  row:["বাছাই পণ্যের সারি","layers","নিজের পছন্দের পণ্যের নতুন সারি"], banner:["বড় ব্যানার","image","পুরো চওড়া একটা ছবি, চাপ দিলে লিংক খোলে"], text:["লেখা","edit","শিরোনাম আর কিছু লেখা"], video:["ভিডিও","play","YouTube বা Facebook ভিডিও"]
};
var ONCE = ["ages","cats","grid","promos","trust","news","fit"];
var TICS = [["truck","ডেলিভারি গাড়ি"],["cash","টাকা"],["undo","ফেরত"],["shield","নিরাপদ"],["check","টিক"],["heart","হার্ট"],["gift","উপহার"],["call","ফোন"],["wa","WhatsApp"],["star","তারা"],["ruler","সাইজ"],["box","প্যাকেট"]];
var THEMES = [
  ["বাদামি","#3A2A22","#96574D","#E3EAEC","#F3ECE4","#FBF8F3","#F3F1EE","#A8834F","#2F211C"],
  ["গোলাপি","#4A2F38","#A8566B","#F6E7EA","#F8EEEA","#FDF9F8","#F6F0F0","#B9896C","#4A2F38"],
  ["নীল","#22324A","#4A6A94","#E3EBF4","#EEF1F4","#F9FAFC","#F1F3F6","#A58B5B","#22324A"],
  ["সবুজ","#2C3A2E","#56734F","#E6EDE4","#F1F0E6","#FAFAF5","#F2F3EE","#A58B4F","#2C3A2E"]
];
var TKEYS = ["ink","acc","air","sand","cream","photo","brass","bar"], TNAMES = {ink:"লেখা ও বোতাম", acc:"দামের ও বিশেষ রং", air:"হালকা ঠান্ডা ব্যাকগ্রাউন্ড", sand:"হালকা উষ্ণ ব্যাকগ্রাউন্ড", cream:"পুরো পাতার ব্যাকগ্রাউন্ড", photo:"ছবির পেছনের রং", brass:"সোনালি ছোঁয়া", bar:"উপরের ঘোষণা আর ফুটার"};

function kStart(){ KD = clone(cfg); KB = clone(cfg); KNOTE = {}; }
function renderCZ(){
  if(!KD || !kDirty()) kStart();
  var ro = !canDo("site", true), tab = {slider:kSlider, sections:kSections, ages:kAges, look:kLook, top:kTop, words:kWords, back:kBack}[kTab];
  var y = window.scrollY;
  $("#cz").classList.add("kz");
  if(!$("#kSide")){
    $("#cz").innerHTML = '<div class="kbar"><div class="cztabs" role="tablist" id="czTabs"></div><div class="ksave" id="kSave"></div></div><div class="kgrid"><div class="czb" id="czBody"></div><aside class="kside" id="kSide"><div class="ksh"><b>যেমন দেখাবে</b><span class="kseg"><button type="button" data-ka="dev" data-d="m">ফোন</button><button type="button" data-ka="dev" data-d="d">কম্পিউটার</button></span><span class="kseg"><button type="button" data-ka="plang" data-d="bn">বাংলা</button><button type="button" data-ka="plang" data-d="en">EN</button></span><button type="button" class="mini kclose" data-ka="pv" aria-label="বন্ধ করুন">'+ic("x")+'</button></div><div class="kfr" id="kFr"></div><p class="khint">সেকশনে চাপ দিলে সেটার সেটিং খুলবে। সেভ করার আগে ক্রেতারা কিছুই দেখবে না।</p></aside></div>';
    kFrame();
  }
  $("#czTabs").innerHTML = KTABS.map(function(x){ return '<button role="tab" aria-selected="'+(x[0] === kTab)+'" data-ka="tab" data-t="'+x[0]+'">'+esc(x[1])+'<small>'+x[2]+'</small></button>'; }).join("");
  $("#czBody").innerHTML = (ro ? '<p class="note2">'+ic("info")+'<span>আপনার একাউন্ট দিয়ে শুধু দেখা যাবে, বদলানো যাবে না।</span></p>' : '') + tab();
  kSaveBar(); window.scrollTo(0, y);
}
function kSaveBar(){
  var d = kDirty(), b = $("#kSave"); if(!b) return;
  b.classList.toggle("on", d);
  b.innerHTML = '<span>'+(KSAV ? 'সেভ হচ্ছে…' : d ? '<b>সেভ করা হয়নি।</b> সেভ করলে সাইটে দেখা যাবে।' : ic("check")+'সব সেভ করা আছে')+'</span><button type="button" class="btn b-out sm kpv" data-ka="pv">'+ic("eye")+'দেখুন</button>'+(d ? '<button type="button" class="btn b-out sm" data-ka="undo">বাতিল</button>' : '')+'<button type="button" class="btn b-em sm" data-ka="save"'+(d && !KSAV && canDo("site", true) ? '' : ' disabled')+'>'+ic("check")+'সেভ করুন</button>';
}
var kTouch = (function(){ var tm; return function(at){ if(at !== undefined) kAt = at; kSaveBar(); clearTimeout(tm); tm = setTimeout(function(){ kPush(); }, 160); }; })();
function kProblem(){
  var bad = "";
  if(!(KD.slides || []).some(function(s){ return s.on; })) bad = "স্লাইডারে অন্তত একটা স্লাইড চালু রাখুন।";
  KD.home.ages.forEach(function(a){ if(!/^[A-Za-z0-9-]{1,20}$/.test(a.id)) bad = "সাইজের কোডে শুধু ইংরেজি অক্ষর, সংখ্যা আর - দিন (যেমন 2-3Y)।"; if(KD.home.ages.filter(function(x){ return x.id === a.id; }).length > 1) bad = "একই সাইজের কোড (" + a.id + ") দুইবার আছে।"; });
  if(!KD.home.ages.length) bad = "অন্তত একটা বয়স রাখুন।";
  return bad;
}
function kSave(then){
  var bad = kProblem(); if(bad){ toast("সেভ হয়নি", bad); return; }
  // only what was changed here is written, so a change made elsewhere in the panel is not undone
  Object.keys(KD).forEach(function(k){ if(JSON.stringify(KD[k]) !== JSON.stringify(KB[k])) cfg[k] = clone(KD[k]); });
  Object.keys(KB).forEach(function(k){ if(!(k in KD)) delete cfg[k]; });
  var want = JSON.stringify(cfg); KSAV = 1; kSaveBar(); clearTimeout(syncTimer);
  syncChain = syncChain.then(runSync, runSync).then(function(){
    KSAV = 0;
    if(SNAP.cfg === JSON.stringify(DB.cfg) && JSON.stringify(DB.cfg.home) === JSON.stringify(JSON.parse(want).home)){ kStart(); logA("Homepage changed", ""); toast("সেভ হয়েছে", "সাইটে এখনই দেখা যাচ্ছে"); if(then) then(); }
    else { cfg = DB.cfg = JSON.parse(SNAP.cfg); }
    if(A.page === "site") renderCZ();
  });
}
window.addEventListener("beforeunload", function(e){ if(adminMode && kDirty()){ e.preventDefault(); e.returnValue = ""; } });

// ----- live preview -----
function kFrame(){ $("#kFr").innerHTML = '<iframe title="ওয়েবসাইটের প্রিভিউ" src="/?preview=1"></iframe>'; kSize(); }
function kSize(){
  var b = $("#kFr"), f = b && b.querySelector("iframe"); if(!f || !b.clientWidth) return;
  var w = kDev === "m" ? 390 : 1366, h = kDev === "m" ? 780 : 860, s = Math.min(b.clientWidth / w, (window.innerHeight - 210) / h, 1);
  f.style.width = w + "px"; f.style.height = h + "px"; f.style.transform = "scale(" + s + ")"; b.style.height = Math.round(h * s) + "px"; f.style.left = Math.round((b.clientWidth - w * s) / 2) + "px";
  $$("#kSide [data-ka=dev]").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.d === kDev)); });
  $$("#kSide [data-ka=plang]").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.d === kLang)); });
}
var kLang = "bn";
function kPush(){
  var f = document.querySelector("#kFr iframe"); if(!f || !f.contentWindow || !KD) return;
  var m = {k:"cfg", cfg:KD, categories:CATS, site:SITE(), lang:kLang, slide:-1}, op = Object.keys(kOpen).filter(function(k){ return kOpen[k] && /^sl-/.test(k); })[0];
  if(kTab === "slider" && op) m.slide = +op.slice(3);
  if(kAt){ m.at = kAt; kAt = ""; }
  f.contentWindow.postMessage(m, location.origin);
}
window.addEventListener("resize", function(){ if(adminMode) kSize(); });
window.addEventListener("message", function(e){
  var f = document.querySelector("#kFr iframe"), m = e.data || {};
  if(!f || e.origin !== location.origin || e.source !== f.contentWindow) return;
  if(m.k === "ready"){ kPush(); return; }
  if(m.k !== "pick" || !KD) return;
  kOpen = {};
  if(m.sec === "slider"){ kTab = "slider"; } else { kTab = "sections"; kOpen["se-" + String(m.sec)] = 1; }
  document.body.classList.remove("kpvon"); renderCZ();
  var r = document.querySelector('[data-row="se-'+String(m.sec).replace(/[^A-Za-z0-9_-]/g, "")+'"]'); if(r) r.scrollIntoView({block:"start", behavior:"smooth"});
});

// ----- tab: slider -----
function kSlider(){
  var S = KD.slides;
  return '<div class="khelp">'+ic("info")+'<div><b>স্লাইডার কীভাবে বদলাবেন</b><ol><li>নিচের যেকোনো স্লাইডে চাপ দিলে সেটা খুলবে।</li><li>কম্পিউটারের ছবি <b>1600 × 673</b>, ফোনের ছবি <b>1080 × 1350</b> দিলে সবচেয়ে সুন্দর দেখায়। দুইটাই দিন।</li><li>তীর দিয়ে আগে-পরে সাজান, ময়লার ঝুড়ি দিয়ে মুছুন।</li><li>শেষে নিচে <b>সেভ করুন</b> চাপুন।</li></ol></div></div>'
    + '<div class="addrow">'+kAdd("sl-pic", "ছবির স্লাইড", "b-em")+kAdd("sl-text", "লেখার স্লাইড")+(S.some(function(s){ return s.kind === "offer"; }) ? '' : kAdd("sl-offer", "অফারের স্লাইড"))+'</div>'
    + S.map(function(s, i){
      var p = "slides." + i, offer = s.kind === "offer";
      return kRow("sl-" + i, {on:s.on, sw:p + ".on", th:s.img || s.imgM || s.bgimg || (s.art || [])[0] || "", bg:(bgOf(s.bg) || {}).bg, ic:"tag", t:(i + 1) + ". " + ((s.h || {}).bn || (s.h || {}).en || (s.img ? "ছবির স্লাইড" : "স্লাইড")), s:offer ? "অফার: সবচেয়ে বড় ছাড় নিজে থেকে দেখায়" : s.img ? "ছবির স্লাইড" : "লেখার স্লাইড",
        tools:kTools("slides", i, S.length, '<button type="button" class="mini" data-ka="sl-copy" data-i="'+i+'" aria-label="কপি করুন" title="কপি করুন">'+ic("copy")+'</button>'),
        body:function(){
          if(offer) return '<p class="khint top">এই স্লাইডে যে সংখ্যাটা বড় করে দেখায় সেটা আপনার পণ্যের সবচেয়ে বড় ছাড়, নিজে থেকে বদলায়। কোনো পণ্যে ছাড় না থাকলে স্লাইডটা লুকিয়ে যায়।</p>'
            + kTwo("উপরের ছোট লেখা", p + ".pill") + kTwo("সংখ্যার আগের লেখা", p + ".p") + kTwo("সংখ্যার পাশের লেখা", p + ".h") + kTwo("বোতামের লেখা", p + ".btn")
            + '<div class="two">' + kSel("চাপ দিলে কোথায় যাবে", p + ".link", kLinks()) + kSel("পেছনের রং", p + ".bg", kBgs()) + '</div>'
            + kImg("পেছনের ছবি (না দিলেও চলবে)", p + ".bgimg", 1920, 1080, "ছবির উপর লেখা বসবে, তাই মাঝখানটা ফাঁকা এমন ছবি ভালো।");
          return kImg("কম্পিউটারের ছবি", p + ".img", 1600, 673, "লেখা ছবির ভেতরে থাকলে নিচের লেখার ঘরগুলো ফাঁকা রাখুন। ঘরে কিছু লিখলে সেটা ছবির উপরে বসবে।")
            + kImg("ফোনের ছবি", p + ".imgM", 1080, 1350, "বেশির ভাগ ক্রেতা ফোনে দেখে, তাই এটা অবশ্যই দিন।")
            + '<div class="two">' + kSel("ফোনে ছবি কীভাবে দেখাবে", p + ".fit", [["fit","পুরো ছবি, কিছু কাটবে না"],["fill","পুরো জায়গা ভরাট, পাশে কাটতে পারে"]]) + kSel("ভরাট করলে কোন অংশ দেখাবে", p + ".pos", [["center","মাঝখান"],["top","উপর"],["upper","একটু উপর"],["lower","একটু নিচ"],["bottom","নিচ"],["left","বাম"],["right","ডান"]]) + '</div>'
            + kSel("চাপ দিলে কোথায় যাবে", p + ".link", kLinks()) + kVid(p + ".vid")
            + '<details class="kmore"'+(s.img ? '' : ' open')+'><summary>'+(s.img ? 'ছবির উপরে লেখা (ইচ্ছা হলে)' : 'লেখা')+'</summary>' + kTwo("ছোট লেখা", p + ".pill") + kTwo("বড় শিরোনাম", p + ".h") + kTwo("বিবরণ", p + ".p", {area:1}) + kTwo("বোতামের লেখা", p + ".btn") + kSel("পেছনের রং", p + ".bg", kBgs())
            + '<div class="fld">পাশের পণ্যের ছবি (৩টা পর্যন্ত)</div>'+kArt(p, s)+'</details>';
        }}); }).join("")
    + kCard("কত সেকেন্ড পর পর বদলাবে", "৫ থেকে ৭ সেকেন্ড দিলে মানুষ পড়ার সময় পায়।", kIn("সেকেন্ড", "interval", {type:"number", min:3, max:20, step:.5}));
}
function kArt(p, s){ var a = s.art || []; return '<div class="kart">'+a.map(function(x, j){ return '<span class="kth"><img src="'+esc(I(x))+'" alt=""><button type="button" class="swx" data-ka="art-rm" data-p="'+p+'" data-i="'+j+'" aria-label="সরান">'+ic("x")+'</button></span>'; }).join("")+(a.length < 3 ? '<select data-ka-art="'+p+'" aria-label="পণ্যের ছবি যোগ করুন">'+kProds().map(function(x){ return '<option value="'+esc(x[0])+'">'+esc(x[0] ? x[1] : "+ পণ্যের ছবি যোগ করুন")+'</option>'; }).join("")+'</select>' : '')+'</div>'; }

// ----- tab: sections -----
function kSections(){
  var L2 = KD.home.sections, have = {}; L2.forEach(function(s){ have[s.type] = 1; });
  return '<div class="khelp">'+ic("info")+'<div><b>হোম পেজের অংশগুলো</b><p>যেভাবে নিচে সাজানো, সাইটেও সেভাবে দেখাবে। পাশের বোতাম দিয়ে চালু-বন্ধ, তীর দিয়ে আগে-পরে, পেন্সিলে চাপ দিয়ে লেখা আর ছবি বদলান। মুছে ফেললেও নিচ থেকে আবার যোগ করা যায়।</p></div></div>'
    + L2.map(function(s, i){ var k = KTYPE[s.type] || [s.type, "grid", ""], n = (s.h || {}).bn || (s.h || {}).en;
      return kRow("se-" + s.id, {on:s.on, sw:"home.sections." + i + ".on", th:"", ic:k[1], t:n || k[0], s:n ? k[0] : k[2], tools:kTools("home.sections", i, L2.length), body:function(){ return kSec(s, "home.sections." + i); }}); }).join("")
    + kCard("নতুন অংশ যোগ করুন", "", '<div class="kadds">'+Object.keys(KTYPE).filter(function(t2){ return ONCE.indexOf(t2) < 0 || !have[t2]; }).map(function(t2){ var k = KTYPE[t2]; return '<button type="button" data-ka="se-add" data-t="'+t2+'">'+ic(k[1])+'<span><b>'+esc(k[0])+'</b><small>'+esc(k[2])+'</small></span></button>'; }).join("")+'</div>');
}
function kSrc(p, s){
  var S = s.src || {};
  return kSel("কোন পণ্য দেখাবে", p + ".src.mode", [["auto","নিজে থেকে: সব পণ্য, নতুনগুলো আগে"],["new","“নতুন” টিক দেওয়া পণ্য"],["top","“বেশি বিক্রি” টিক দেওয়া পণ্য"],["cat","একটা ক্যাটাগরির পণ্য"],["pick","আমি নিজে বাছব"]], {redraw:1, hint:"পণ্য কম থাকলে ফাঁকা জায়গা অন্য পণ্য দিয়ে ভরে যায়।"})
    + (S.mode === "cat" ? kSel("ক্যাটাগরি", p + ".src.cat", [["","— বাছুন —"]].concat(CATS.map(function(c){ return [c.id, c.bn + " · " + c.en]; }))) : '')
    + (S.mode === "pick" ? '<div class="kpk">'+(S.ids || []).map(function(id, j){ var x = BY[id]; return '<span class="kpi">'+(x ? '<img src="'+esc(I(x.img))+'" alt="">' : '')+'<b>'+esc(x ? x.bn || x.en : "মুছে ফেলা পণ্য")+'</b><button type="button" class="swx" data-ka="pk-rm" data-p="'+p+'" data-i="'+j+'" aria-label="সরান">'+ic("x")+'</button></span>'; }).join("")+'<select data-ka-pick="'+p+'" aria-label="পণ্য যোগ করুন">'+kProds().map(function(x){ return '<option value="'+esc(x[0])+'">'+esc(x[0] ? x[1] : "+ পণ্য যোগ করুন")+'</option>'; }).join("")+'</select></div>' : kIn("কয়টা দেখাবে", p + ".src.max", {type:"number", min:1, max:30}));
}
function kItems(p, s, label, more){ var it = s.items || []; return '<div class="kits">'+it.map(function(x, j){ return '<div class="kit"><div class="kith"><b>'+label+' '+(j + 1)+'</b>'+kTools(p + ".items", j, it.length)+'</div>'+(more ? more(p + ".items." + j) : '')+kTwo(s.type === "faq" ? "প্রশ্ন" : "শিরোনাম", p + ".items." + j + ".h")+kTwo(s.type === "faq" ? "উত্তর" : "লেখা", p + ".items." + j + ".p", {area:1})+'</div>'; }).join("")+'<button type="button" class="btn b-out sm" data-ka="it-add" data-p="'+p+'">'+ic("plus")+'আরেকটা যোগ করুন</button></div>'; }
function kSec(s, p){
  var head = kTwo("শিরোনাম", p + ".h"), sub = kTwo("নিচের ছোট লেখা", p + ".p"), btn = '<div>'+kTwo("বোতামের লেখা", p + ".btn")+'</div>'+kSel("বোতামে চাপ দিলে কোথায় যাবে", p + ".link", kLinks()), vars = '<p class="khint top">লেখার ভেতর {brand} দিলে দোকানের নাম, {inside} {outside} {free} দিলে ডেলিভারির টাকা নিজে থেকে বসে।</p>';
  switch(s.type){
    case "ages": return head + sub + '<p class="khint top">বয়স যোগ-বাদ দিতে উপরের “বয়স ও সাইজ” ট্যাবে যান।</p>';
    case "line": return head + sub + kTwo("ফিতার লেখা", p + ".tag") + btn + kSrc(p, s);
    case "rail": return head + kTwo("দ্বিতীয় লাইন", p + ".p") + kSrc(p, s);
    case "row": return head + sub + kSrc(p, s) + btn;
    case "cats": return head + kSel("যে ক্যাটাগরিতে পণ্য নেই", p + ".empty", [["","নিজে থেকে: দোকান ভরলে লুকিয়ে যাবে"],["show","সব সময় দেখাও"],["hide","কখনো দেখিও না"]]) + '<button type="button" class="btn b-out sm" data-ap="categories">'+ic("edit")+'ক্যাটাগরি যোগ, মোছা বা ছবি বদলান</button>';
    case "grid": return head + kIn("প্রথমে কয়টা পণ্য দেখাবে", p + ".max", {type:"number", min:4, max:48, hint:"বাকিগুলো “আরও দেখুন” চাপলে আসে।"});
    case "promos": return kPromos();
    case "close": return '<p class="khint top">একটা পণ্য বাছলেই চলে, সেই পণ্যের ছবিগুলো নিজে থেকে বসবে। চাইলে আলাদা ছবি দিন।</p>' + head + sub + kSel("পণ্য", p + ".pid", kProds()) + kImg("বাম পাশের বড় ছবি (ইচ্ছা হলে)", p + ".img", 1000, 1250) + kImg("আগের ছবি: পুরো পণ্য (ইচ্ছা হলে)", p + ".imgA", 1000, 1000) + kImg("পরের ছবি: কাপড় কাছ থেকে (ইচ্ছা হলে)", p + ".imgB", 1000, 1000, "আগের ছবির সমান মাপের দিন।") + kTwo("বোতামের লেখা", p + ".btn");
    case "look": return '<p class="khint top">একটা ছবি দিন, তারপর ছবির যেখানে পণ্যটা আছে সেখানে চাপ দিন, একটা + চিহ্ন বসবে। সেটার পণ্য নিচ থেকে বাছুন। কিছু না দিলে নতুন দুইটা পণ্য দেখাবে।</p>' + head + sub + kLooks(s, p);
    case "fit": return head + sub + kImg("পাশের ছবি", p + ".img", 800, 1200, "পেছন ফাঁকা (transparent) PNG দিন। না দিলে জিরাফের ছবি থাকবে।", {contain:1, png:1});
    case "cols": return head + vars + kItems(p, s, "কলাম");
    case "faq": return head + vars + kItems(p, s, "প্রশ্ন");
    case "trust": return vars + kItems(p, s, "সুবিধা", function(q){ return kSel("আইকন", q + ".ic", TICS); });
    case "news": return head + sub;
    case "banner": return kImg("কম্পিউটারের ছবি", p + ".img", 1600, 600) + kImg("ফোনের ছবি", p + ".imgM", 1080, 1080) + '<p class="khint top">ছবির ভেতরেই লেখা থাকলে নিচের লেখাগুলো ফাঁকা রাখুন।</p>' + head + sub + btn;
    case "text": return head + kTwo("লেখা", p + ".p", {area:1, rows:6}) + btn;
    case "video": return head + sub + kVid(p + ".vid");
  }
  return head + sub;
}
function kLooks(s, p){
  var ls = s.looks || [];
  return ls.map(function(k, j){ var q = p + ".looks." + j; return '<div class="kit"><div class="kith"><b>ছবি '+(j + 1)+'</b>'+kTools(p + ".looks", j, ls.length)+'</div>'+kImg("ছবি", q + ".img", 1000, 1333)
    + (k.img ? '<p class="khint top">নিচের ছবিতে চাপ দিয়ে + চিহ্ন বসান।</p><div class="kspot" data-spot="'+q+'"><img src="'+esc(I(k.img))+'" alt="">'+(k.spots || []).map(function(d, n){ return '<i style="left:'+(+d.x)+'%;top:'+(+d.y)+'%">'+(n + 1)+'</i>'; }).join("")+'</div>'+(k.spots || []).map(function(d, n){ return '<div class="kspr"><b>'+(n + 1)+'</b>'+kSel("পণ্য", q + ".spots." + n + ".pid", kProds())+'<button type="button" class="mini danger" data-ka="rm" data-p="'+q+'.spots" data-i="'+n+'" aria-label="মুছুন">'+ic("trash")+'</button></div>'; }).join("") : '')+'</div>'; }).join("")
    + '<button type="button" class="btn b-out sm" data-ka="lk-add" data-p="'+p+'">'+ic("plus")+'ছবি যোগ করুন</button>';
}
function kPromos(){
  var L2 = KD.promos || [];
  return '<p class="khint top">সবচেয়ে সুন্দর দেখায় দুইটা রাখলে।</p>' + L2.map(function(c, j){ var q = "promos." + j; return '<div class="kit'+(c.on ? '' : ' off')+'"><div class="kith"><b>ব্যানার '+(j + 1)+'</b>'+kTools("promos", j, L2.length)+'</div>'+kSw("দেখাবে", q + ".on")+kImg("ছবি", q + ".img", 1200, 900, "পেছন ফাঁকা PNG হলে রঙিন ব্যাকগ্রাউন্ডের উপর বসবে, সাধারণ ছবি হলে পুরোটা ভরে যাবে।", {contain:1})+kTwo("ছোট লেখা", q + ".k")+kTwo("শিরোনাম", q + ".h")+'<div class="two">'+kSel("চাপ দিলে কোথায় যাবে", q + ".link", kLinks())+kSel("পেছনের রং", q + ".bg", Object.keys(PBG).map(function(k){ return [k, PBG[k].label || k]; }))+'</div></div>'; }).join("")
    + '<button type="button" class="btn b-out sm" data-ka="pr-add">'+ic("plus")+'ব্যানার যোগ করুন</button>';
}

// ----- tab: ages and sizes -----
function kAges(){
  var a = KD.home.ages;
  return '<div class="khelp">'+ic("info")+'<div><b>এই এক তালিকা থেকেই সব হয়</b><p>বয়সের বোতাম, সাইজ মেলানো, সাইজ চার্ট আর পণ্যের সাইজের পাশের লেখা, সব এখান থেকে আসে। <b>কোড</b> আর পণ্যের সাইজ হুবহু একই হতে হবে (যেমন পণ্যে 2-3Y থাকলে এখানেও 2-3Y)।</p></div></div>'
    + a.map(function(x, i){ var p = "home.ages." + i, used = P.filter(function(q){ return q.sizes.indexOf(x.id) > -1; }).length;
      return kRow("ag-" + i, {t:x.bn || x.en || x.id, s:"কোড " + x.id + " · " + x.h + " সেমি পর্যন্ত · " + used + "টা পণ্যে আছে", tools:kTools("home.ages", i, a.length), body:function(){
        return kIn("কোড", p + ".id", {len:20, hint:"শুধু ইংরেজি অক্ষর, সংখ্যা আর -"+(used ? "। এই কোড এখন "+used+"টা পণ্যে ব্যবহার হচ্ছে, বদলালে পণ্যেও বদলাতে হবে।" : "")}) + kTwo("পুরো নাম", p, {}) + kTwo("বোতামের বড় লেখা", p + ".big") + kTwo("বোতামের ছোট লেখা", p + ".u")
          + '<div class="two">' + kIn("সর্বোচ্চ উচ্চতা (সেমি)", p + ".h", {type:"number", min:1, max:220}) + kIn("বুকের মাপ (সেমি)", p + ".c", {type:"number", min:0, max:200, hint:"না জানলে 0 দিন, তখন দেখাবে না।"}) + '</div>'; }}); }).join("")
    + '<div class="addrow">'+kAdd("ag-add", "নতুন বয়স যোগ করুন", "b-em")+'</div>'
    + kCard("সার্চের পরামর্শ", "সার্চ ঘরে যে লেখা নিজে নিজে টাইপ হয়। প্রতি লাইনে একটা।", kTwo("লেখা", "home.search.typed", {area:1, rows:4}))
    + kCard("জনপ্রিয় সার্চ", "সার্চ খুললে যে বোতামগুলো দেখায়। প্রতি লাইনে একটা। ফাঁকা রাখলে ক্যাটাগরির নাম দেখাবে।", kTwo("লেখা", "home.search.chips", {area:1, rows:4}))
    + kCard("একই জিনিসের আলাদা নাম", "এক লাইনে কমা দিয়ে লিখুন। যেমন: shoe, জুতা, জুতো। যেকোনো একটা লিখলে সবগুলোর পণ্য আসবে।", kArea("তালিকা", "home.search.syn", {rows:7}));
}

// ----- tab: colours -----
function kLook(){
  var T2 = KD.home.theme;
  return kCard("তৈরি রঙের সেট", "একটা চাপ দিন, পুরো সাইটের রং বদলে যাবে। পাশের প্রিভিউতে দেখে তারপর সেভ করুন।", '<div class="kthm">'+THEMES.map(function(x, i){ return '<button type="button" data-ka="thm" data-i="'+i+'" aria-pressed="'+TKEYS.every(function(k, j){ return String(T2[k]).toUpperCase() === x[j + 1]; })+'"><span>'+x.slice(1, 6).map(function(c){ return '<i style="background:'+c+'"></i>'; }).join("")+'</span>'+x[0]+'</button>'; }).join("")+'</div>')
    + kCard("নিজের রং", "প্রতিটা রঙে চাপ দিয়ে বদলান। লেখার রং গাঢ় আর ব্যাকগ্রাউন্ড হালকা রাখলে পড়তে সুবিধা।", '<div class="kcols">'+TKEYS.map(function(k){ return '<label class="fld"><input type="color" data-k="home.theme.'+k+'" value="'+esc(T2[k])+'">'+TNAMES[k]+'</label>'; }).join("")+'</div><p class="kwarn" id="kCon"'+(kContrast(T2) ? '' : ' hidden')+'>'+ic("info")+'লেখার রং আর ব্যাকগ্রাউন্ড কাছাকাছি, পড়তে কষ্ট হবে। একটা আরও গাঢ় বা হালকা করুন।</p>')
    + kCard("উপরের মেনু", "", kSel("মেনুর চেহারা", "home.head", [["over","স্লাইডারের উপর স্বচ্ছ"],["solid","সব সময় সাদা"]], {hint:"স্লাইডারের ছবির উপরের দিক হালকা রঙের হলে “সব সময় সাদা” দিন, লোগো পরিষ্কার দেখাবে।"}) + kSw("সবার নিচে বড় করে দোকানের নাম দেখাও", "home.wordmark", true))
    + kCard("লোগো", "পেছন ফাঁকা (transparent) PNG দিন। নামও এখান থেকে বদলায়।", kIn("দোকানের নাম", "brand.name", {len:40}) + kImg("লোগো", "brand.logo", 800, 300, "চারপাশের খালি জায়গা কেটে দিন।", {contain:1, png:1}) + '<button type="button" class="btn b-out sm" data-ap="site2">'+ic("edit")+'সাদা লোগো, আইকন, গুগলের লেখা</button>');
}
function lum(h){ var c = [1, 3, 5].map(function(i){ var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function kContrast(T2){ if(!hexOk(T2.ink) || !hexOk(T2.cream)) return false; var a = lum(T2.ink), b = lum(T2.cream); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5; }

// ----- tab: announcement and delivery -----
function kTop(){
  var tk = KD.ticker || [];
  return kCard("সবার উপরের ঘোষণা", "এক লাইনে ছোট কথা লিখুন। {free} লিখলে ফ্রি ডেলিভারির টাকাটা নিজে থেকে বসে, তাই দাম বদলালে এখানে বদলাতে হবে না।", kSw("ঘোষণা দেখাও", "tickerOn") + tk.map(function(x, i){ return '<div class="kit"><div class="kith"><b>লাইন '+(i + 1)+'</b>'+kTools("ticker", i, tk.length)+'</div>'+kTwo("লেখা", "ticker." + i)+'</div>'; }).join("") + '<div class="addrow">'+kAdd("tk-add", "লাইন যোগ করুন")+'</div>')
    + (canDo("settings", true) ? kCard("ডেলিভারি চার্জ (টাকা)", "চেকআউটে ঠিক এই টাকাই ধরা হয়।", '<div class="three">'+kIn("ঢাকার ভেতরে", "delivery.inside", {type:"number"})+kIn("ঢাকার বাইরে", "delivery.outside", {type:"number"})+kIn("ঢাকায় কত টাকা থেকে ফ্রি", "delivery.free", {type:"number", hint:"0 দিলে ফ্রি ডেলিভারি বন্ধ।"})+'</div>') : '')
    + kCard("ফোন, WhatsApp, ঠিকানা, Facebook", "", '<button type="button" class="btn b-out sm" data-ap="settings">'+ic("edit")+'দোকানের সেটিং খুলুন</button>');
}

// ----- tab: small words -----
function kWords(){
  return '<div class="khelp">'+ic("info")+'<div><b>সাইটের যেকোনো ছোট লেখা বদলান</b><p>বোতাম, মেনু, চেকআউটের লেখা, সব এখানে আছে। যে লেখাটা বদলাতে চান সেটা খুঁজুন, তারপর নতুন লেখা দিন। ফাঁকা রাখলে আগেরটাই থাকবে।</p></div></div><label class="fld">লেখা খুঁজুন<input type="search" id="kWq" value="'+esc(kWordQ)+'" placeholder="যেমন: কার্ট, অর্ডার, Buy"></label><div id="kWl">'+kWordList()+'</div>';
}
function kWordList(){
  var W = KD.words || {}, q = kWordQ.trim().toLowerCase(), ks = Object.keys(T.bn).filter(function(k){ return /^[A-Za-z0-9_]{1,30}$/.test(k) && typeof T.bn[k] === "string" && !/^c_/.test(k); });
  ks = ks.filter(function(k){ return q ? (T.bn[k] + " " + (T.en[k] || "") + " " + ((W[k] || {}).bn || "") + " " + ((W[k] || {}).en || "")).toLowerCase().indexOf(q) > -1 : !!W[k]; });
  if(!ks.length) return '<p class="empty2">'+(q ? "এমন লেখা পাওয়া যায়নি।" : "এখনো কোনো লেখা বদলানো হয়নি। উপরে খুঁজুন।")+'</p>';
  return ks.slice(0, 40).map(function(k){ var w = W[k] || {}; return '<div class="kit"><div class="two">'+["bn","en"].map(function(l){ return '<label class="fld">'+esc(T[l][k] || "")+'<input type="text" data-w="'+k+'" data-l="'+l+'" maxlength="300" value="'+esc(w[l] || "")+'" placeholder="'+esc(T[l][k] || "")+'"></label>'; }).join("")+'</div></div>'; }).join("")+(ks.length > 40 ? '<p class="khint top">আরও আছে, খোঁজার লেখা আরেকটু লম্বা করুন।</p>' : '');
}

// ----- tab: history -----
var kHist = null;
function kBack(){
  if(!kHist) api("GET", "/api/admin/cfg/history").then(function(r){ kHist = r.history; if(A.page === "site" && kTab === "back") renderCZ(); }, function(e){ kHist = []; toast("তালিকা আনা গেল না", errText(e)); });
  return kCard("আগের অবস্থায় ফিরুন", "প্রতিবার সেভ করলে আগেরটা এখানে থেকে যায়। একটা বেছে নিলে প্রিভিউতে দেখাবে, পছন্দ হলে সেভ করুন।", !kHist ? '<p class="empty2">আনা হচ্ছে…</p>' : kHist.length ? '<div class="khis">'+kHist.map(function(h){ return '<div><span><b>'+fdt(h.at)+'</b><small>'+esc(h.who)+' বদলানোর আগের অবস্থা</small></span><button type="button" class="btn b-out sm" data-ka="hist" data-i="'+h.id+'">'+ic("undo")+'এটা দেখুন</button></div>'; }).join("")+'</div>' : '<p class="empty2">এখনো কিছু সেভ করা হয়নি।</p>')
    + kCard("শুরুর নকশা", "হোম পেজের সাজানো, লেখা আর রং প্রথম দিনের মতো হবে। পণ্য, স্লাইডার, লোগো আর অর্ডার যেমন আছে তেমনই থাকবে।", '<button type="button" class="btn b-out sm" data-ka="fresh">'+ic("undo")+'শুরুর নকশা আনুন</button>');
}

// ----- what the buttons do -----
function kNewSec(t2){
  var d = HOME_DEF.home.sections.filter(function(s){ return s.type === t2; })[0], used = KD.home.sections.map(function(s){ return s.id; }), s = d ? clone(d) : {type:t2, h:bi0(), p:bi0()};
  if(!s.id || used.indexOf(s.id) > -1) s.id = newId("s");
  s.on = true;
  if(t2 === "row") Object.assign(s, {h:bi0("বাছাই পণ্য", "Our picks"), src:{mode:"auto", cat:"", ids:[], max:8}, btn:bi0("সব দেখুন", "See everything"), link:"all"});
  if(t2 === "banner") Object.assign(s, {img:"", imgM:"", btn:bi0(), link:"all"});
  if(t2 === "text") Object.assign(s, {h:bi0("শিরোনাম", "Heading"), p:bi0("এখানে লিখুন।", "Write here."), btn:bi0(), link:"all"});
  if(t2 === "video") Object.assign(s, {h:bi0("ভিডিও দেখুন", "Watch"), vid:""});
  return s;
}
function kList(path){ var l = kGet(path); if(!Array.isArray(l)){ l = []; kSet(path, l); } return l; }
var KACT = {
  tab:function(b){ kTab = b.dataset.t; kOpen = {}; if(kTab === "back") kHist = null; renderCZ(); window.scrollTo(0, 0); kPush(); },
  open:function(b){ var id = b.dataset.id, was = kOpen[id]; kOpen = {}; if(!was) kOpen[id] = 1; renderCZ(); kAt = /^se-/.test(id) ? id.slice(3) : /^sl-/.test(id) ? "slider" : ""; kPush(); },
  save:function(){ kSave(); },
  undo:function(){ if(!confirm("সেভ না করা সব বদল বাতিল হবে। ঠিক আছে?")) return; kStart(); renderCZ(); kPush(); },
  pv:function(){ document.body.classList.toggle("kpvon"); kSize(); },
  dev:function(b){ kDev = b.dataset.d; kSize(); },
  plang:function(b){ kLang = b.dataset.d; kSize(); kPush(); },
  mv:function(b){ var l = kList(b.dataset.p), i = +b.dataset.i, j = i + +b.dataset.d; if(j < 0 || j >= l.length) return; l.splice(j, 0, l.splice(i, 1)[0]); if(b.dataset.p !== "home.sections" && !/\.(items|looks)$|promos|ticker/.test(b.dataset.p)) kOpen = {}; return 1; },
  rm:function(b){
    var l = kList(b.dataset.p), i = +b.dataset.i;
    if(b.dataset.p === "slides" && l.length < 2){ toast("মোছা গেল না", "অন্তত একটা স্লাইড রাখুন"); return; }
    if(b.dataset.p === "home.sections" && l.length < 2){ toast("মোছা গেল না", "অন্তত একটা অংশ রাখুন"); return; }
    if(b.dataset.p === "home.ages" && l.length < 2){ toast("মোছা গেল না", "অন্তত একটা বয়স রাখুন"); return; }
    if(!confirm("এটা মুছে ফেলব? সেভ করার আগে “বাতিল” চাপলে ফিরে আসবে।")) return;
    var gone = l.splice(i, 1)[0]; if(b.dataset.p === "home.sections" && HOME_DEF.home.sections.some(function(s){ return s.type === gone.type; })) KD.home.gone = (KD.home.gone || []).filter(function(x){ return x !== gone.type; }).concat(gone.type).slice(-60);
    if(/^(slides|home\.ages|home\.sections)$/.test(b.dataset.p)) kOpen = {}; return 1;
  },
  noimg:function(b){ kSet(b.dataset.p, ""); delete KNOTE[b.dataset.p]; return 1; },
  "sl-pic":function(){ KD.slides.push({on:true, kind:"", img:"", imgM:"", fit:"fit", pos:"center", bg:"slate", art:[], pill:bi0(), h:bi0(), p:bi0(), btn:bi0(), link:"all", vid:""}); kOpen = {}; kOpen["sl-" + (KD.slides.length - 1)] = 1; return 2; },
  "sl-text":function(){ KD.slides.push({on:true, kind:"", img:"", imgM:"", bg:"rose", art:sorted(PL()).filter(function(p){ return p.img; }).slice(0, 3).map(function(p){ return p.img; }), pill:bi0("নতুন এসেছে", "New in"), h:bi0("এখানে শিরোনাম লিখুন", "Your heading here"), p:bi0("এক লাইনে বলুন কী পাওয়া যাচ্ছে।", "Say in one line what is new."), btn:bi0("এখনই দেখুন", "Shop now"), link:"all", vid:""}); kOpen = {}; kOpen["sl-" + (KD.slides.length - 1)] = 1; return 2; },
  "sl-offer":function(){ KD.slides.unshift(clone(HOME_DEF.offer)); kOpen = {"sl-0":1}; return 1; },
  "sl-copy":function(b){ var i = +b.dataset.i; KD.slides.splice(i + 1, 0, clone(KD.slides[i])); kOpen = {}; kOpen["sl-" + (i + 1)] = 1; return 1; },
  "art-rm":function(b){ kList(b.dataset.p + ".art").splice(+b.dataset.i, 1); return 1; },
  "pk-rm":function(b){ kList(b.dataset.p + ".src.ids").splice(+b.dataset.i, 1); return 1; },
  "se-add":function(b){ var s = kNewSec(b.dataset.t); KD.home.sections.push(s); KD.home.gone = (KD.home.gone || []).filter(function(x){ return x !== s.type; }); kOpen = {}; kOpen["se-" + s.id] = 1; kAt = s.id; return 2; },
  "it-add":function(b){ kList(b.dataset.p + ".items").push({ic:"check", h:bi0(), p:bi0()}); return 1; },
  "lk-add":function(b){ kList(b.dataset.p + ".looks").push({img:"", spots:[]}); return 1; },
  "pr-add":function(){ kList("promos").push({on:true, img:"", bg:Object.keys(PBG)[0], k:bi0(), h:bi0("নতুন ব্যানার", "New banner"), link:"all"}); return 1; },
  "ag-add":function(){ var a = KD.home.ages, l = a[a.length - 1] || {h:80}; a.push({id:"NEW-" + (a.length + 1), bn:"নতুন বয়স", en:"New age", big:bi0("নতুন", "New"), u:bi0("বছর", "years"), h:Math.min(220, (+l.h || 80) + 10), c:0}); kOpen = {}; kOpen["ag-" + (a.length - 1)] = 1; return 2; },
  "tk-add":function(){ kList("ticker").push(bi0("নতুন ঘোষণা", "New announcement")); return 1; },
  thm:function(b){ TKEYS.forEach(function(k, j){ KD.home.theme[k] = THEMES[+b.dataset.i][j + 1]; }); return 1; },
  hist:function(b){ api("GET", "/api/admin/cfg/history/" + b.dataset.i).then(function(r){ var pg = clone(cfg.pages || {}); KD = r.cfg; if(!KD.pages) KD.pages = pg; if(!canDo("settings", true)) KD.delivery = clone(cfg.delivery); renderCZ(); kPush(); toast("আগের অবস্থা আনা হয়েছে", "প্রিভিউ দেখে সেভ করুন"); }, function(e){ toast("আনা গেল না", errText(e)); }); },
  fresh:function(){ if(!confirm("হোম পেজের নকশা, লেখা আর রং শুরুর মতো হবে। সেভ করার আগে প্রিভিউতে দেখতে পাবেন।")) return; KD.home = clone(HOME_DEF.home); return 1; }
};
$("#admin").addEventListener("click", function(e){
  var b = e.target.closest("[data-ka]");
  if(b && KD && KACT[b.dataset.ka]){ e.preventDefault(); var r = KACT[b.dataset.ka](b); if(r){ renderCZ(); kTouch(); if(r === 2){ var o = document.querySelector(".krow.open"); if(o) o.scrollIntoView({block:"start", behavior:"smooth"}); } } return; }
  var sp = e.target.closest("[data-spot]");
  if(sp){ var q = sp.getBoundingClientRect(), l = kList(sp.dataset.spot + ".spots"); if(l.length > 7) return; l.push({pid:(PL()[0] || {}).id || "", x:Math.round((e.clientX - q.left) / q.width * 100), y:Math.round((e.clientY - q.top) / q.height * 100)}); renderCZ(); kTouch(); }
});
$("#admin").addEventListener("input", function(e){
  var el = e.target; if(!KD) return;
  if(el.id === "kWq"){ kWordQ = el.value; $("#kWl").innerHTML = kWordList(); return; }
  if(el.dataset.w){ var W = KD.words = KD.words || {}, w = W[el.dataset.w] = W[el.dataset.w] || bi0(); w[el.dataset.l] = el.value; if(!w.bn && !w.en) delete W[el.dataset.w]; if(!Object.keys(W).length) delete KD.words; kTouch(); return; }
  if(!el.dataset.k || el.tagName === "SELECT") return;
  var v = el.type === "checkbox" ? el.checked : el.dataset.n ? Math.min(+el.max, Math.max(+el.min, parseFloat(el.value) || 0)) : el.value;
  kSet(el.dataset.k, v); kTouch();
  if(el.hasAttribute("data-redraw")) renderCZ();
  if(el.type === "color" && $("#kCon")) $("#kCon").hidden = !kContrast(KD.home.theme);
});
$("#admin").addEventListener("change", function(e){
  var el = e.target; if(!KD) return;
  if(el.dataset.kimg && el.files && el.files[0]){
    var path = el.dataset.kimg, rw = +el.dataset.rw, rh = +el.dataset.rh, draft = KD;
    readImg(el.files[0], Math.max(rw, rh), function(url, w, h){
      if(draft !== KD){ toast("ছবিটা বসানো যায়নি", "আবার দিন"); return; }
      var a = w / h, b = rw / rh; kSet(path, url);
      if(!el.dataset.png && Math.max(a / b, b / a) > 1.15) KNOTE[path] = "ছবিটার মাপ " + w + " × " + h + "। এখানে " + rw + " × " + rh + " দিলে ফাঁকা জায়গা বা কাটা অংশ থাকবে না।"; else if(!el.dataset.png && w < rw * .6) KNOTE[path] = "ছবিটা ছোট (" + w + " × " + h + "), বড় স্ক্রিনে ঝাপসা লাগতে পারে।"; else delete KNOTE[path];
      renderCZ(); kTouch();
    });
    return;
  }
  if(el.dataset.kaArt && el.value){ var p1 = BY[el.value]; if(p1 && p1.img) kList(el.dataset.kaArt + ".art").push(p1.img); renderCZ(); kTouch(); return; }
  if(el.dataset.kaPick && el.value){ var l = kList(el.dataset.kaPick + ".src.ids"); if(l.indexOf(el.value) < 0) l.push(el.value); renderCZ(); kTouch(); return; }
  if(el.dataset.k && el.tagName === "SELECT"){ kSet(el.dataset.k, el.value); if(el.hasAttribute("data-redraw")) renderCZ(); kTouch(); return; }
  if(el.dataset.vid) renderCZ();
});

// ---------- 4. categories: add, rename, picture, order, hide, delete ----------
PAGES.categories.s = "যোগ, নাম বদল, ছবি, সাজানো, লুকানো, মোছা";
function catN(id){ return P.filter(function(p){ return p.cat === id && p.status !== "archived"; }).length; }
function pgCategories(){
  var ro = !canDo("products", true);
  return '<div class="khelp">'+ic("info")+'<div><b>ক্যাটাগরির ছবি</b><p>মাপ <b>800 × 1000 পিক্সেল</b> (চওড়া × উঁচু) দিলে সবচেয়ে সুন্দর দেখায়। সব ক্যাটাগরির ছবি একই রকম আলো আর ব্যাকগ্রাউন্ডের হলে ভালো। ইংরেজি নাম থেকে সাইটের ঠিকানা তৈরি হয়।</p></div></div>'
    + (ro ? '' : '<div class="addrow"><button class="btn b-em sm" data-kc="add">'+ic("plus")+'নতুন ক্যাটাগরি</button></div>')
    + '<div class="cgrid2">' + CATS.map(function(c, i){ var n = catN(c.id), s = c.short || {};
      return '<section class="card2 catc'+(c.on === false ? ' off' : '')+'"><div class="kith"><b>'+(i + 1)+'. '+esc(c.bn)+'</b><button class="mini" data-kc="mv" data-i="'+i+'" data-d="-1"'+(i ? '' : ' disabled')+' aria-label="আগে নিন">'+ic("up2")+'</button><button class="mini" data-kc="mv" data-i="'+i+'" data-d="1"'+(i < CATS.length - 1 ? '' : ' disabled')+' aria-label="পরে নিন">'+ic("down2")+'</button><button class="mini danger" data-kc="rm" data-i="'+i+'" aria-label="মুছুন">'+ic("trash")+'</button></div>'
        + '<div class="kcat"><span class="th big" style="--tint:'+esc(c.tint)+'">'+(c.img ? '<img src="'+esc(I(c.img))+'" alt="">' : ic("image"))+'</span><div class="catf"><label class="up-btn">'+ic("upload")+(c.img ? 'ছবি বদলান' : 'ছবি দিন')+'<input type="file" accept="image/*" data-kcimg="'+i+'"></label><label class="sw2"><input type="checkbox" data-kcf="on" data-ci="'+i+'"'+(c.on !== false ? ' checked' : '')+'><i></i>সাইটে দেখাও</label><p class="mut sm2">'+n+'টা পণ্য · <span class="mono">/c/'+esc(catSlug(c))+'</span></p></div></div>'
        + '<div class="two"><label class="fld">নাম · বাংলা<input type="text" maxlength="60" data-kcf="bn" data-ci="'+i+'" value="'+esc(c.bn)+'"></label><label class="fld">নাম · English<input type="text" maxlength="60" data-kcf="en" data-ci="'+i+'" value="'+esc(c.en)+'"></label></div>'
        + '<div class="two"><label class="fld">মেনুর ছোট নাম · বাংলা<input type="text" maxlength="30" data-kcf="sbn" data-ci="'+i+'" value="'+esc(s.bn || "")+'" placeholder="ফাঁকা রাখলে পুরো নাম"></label><label class="fld">মেনুর ছোট নাম · English<input type="text" maxlength="30" data-kcf="sen" data-ci="'+i+'" value="'+esc(s.en || "")+'"></label></div></section>'; }).join("") + '</div>';
}
PAGEFN.categories = pgCategories;
var catSave = (function(){ var tm; return function(what){ clearTimeout(tm); tm = setTimeout(function(){ reindex(); logA("Category changed", what || ""); aSaved("সেভ হয়েছে", what || ""); }, 700); }; })();
$("#admin").addEventListener("input", function(e){
  var el = e.target, k = el.dataset.kcf; if(!k) return; var c = CATS[+el.dataset.ci]; if(!c) return;
  if(k === "on"){ c.on = el.checked; el.closest(".catc").classList.toggle("off", !el.checked); }
  else if(k === "sbn" || k === "sen"){ c.short = c.short || bi0(); c.short[k.slice(1)] = el.value.trim(); }
  else { if(!el.value.trim()) return; c[k] = el.value.trim(); }
  catSave(c.bn);
});
$("#admin").addEventListener("change", function(e){ var el = e.target; if(el.dataset.kcimg === undefined || !el.files || !el.files[0]) return; var c = CATS[+el.dataset.kcimg]; readImg(el.files[0], 1000, function(url){ c.img = url; catSave(c.bn); aRender(); }); });
$("#admin").addEventListener("click", function(e){
  var b = e.target.closest("[data-kc]"); if(!b) return; var a = b.dataset.kc, i = +b.dataset.i, c = CATS[i];
  if(a === "add"){ aOpenDrawer("নতুন ক্যাটাগরি", '<div class="fs"><label class="fld">নাম · বাংলা<input type="text" id="kcBn" maxlength="60" placeholder="যেমন: স্কুল ব্যাগ"></label><label class="fld">নাম · English'+kHint("সাইটের ঠিকানায় এই নামটা থাকে।")+'<input type="text" id="kcEn" maxlength="60" placeholder="School bags"></label></div>', '<button class="btn b-em sm push" data-kc="add2">'+ic("check")+'যোগ করুন</button>'); return; }
  if(a === "add2"){ var bn = $("#kcBn").value.trim(), en = $("#kcEn").value.trim(); if(!bn || !en){ toast("দুইটা নামই দিন", ""); return; }
    var id = catSlug({id:"cat", en:en}), base = id, n = 2; while(CAT[id]) id = base.slice(0, 26) + "-" + n++;
    CATS.push({id:id, bn:bn, en:en, img:"", tint:"#F3F1EE"}); reindex(); aCloseDrawer(); catSave(bn); aRender(); return; }
  if(a === "mv"){ var j = i + +b.dataset.d; if(j < 0 || j >= CATS.length) return; CATS.splice(j, 0, CATS.splice(i, 1)[0]); catSave("ক্রম"); aRender(); return; }
  if(a === "rm"){ if(CATS.length < 2){ toast("মোছা গেল না", "অন্তত একটা ক্যাটাগরি রাখুন"); return; }
    var all = P.filter(function(p){ return p.cat === c.id; }).length;
    aOpenDrawer("“" + c.bn + "” মুছবেন?", '<div class="fs"><p>'+(all ? 'এই ক্যাটাগরিতে <b>'+all+'টা পণ্য</b> আছে। পণ্যগুলো কোথায় যাবে বেছে দিন।' : 'এই ক্যাটাগরিতে কোনো পণ্য নেই।')+'</p>'+(all ? '<label class="fld">পণ্যগুলো যাবে<select id="kcTo">'+CATS.filter(function(x){ return x !== c; }).map(function(x){ return '<option value="'+esc(x.id)+'">'+esc(x.bn + " · " + x.en)+'</option>'; }).join("")+'</select></label>' : '')+'<p class="mut sm2">শুধু লুকাতে চাইলে মোছার দরকার নেই, “সাইটে দেখাও” বন্ধ করুন।</p></div>', '<button class="btn b-out sm pdel" data-kc="rm2" data-i="'+i+'">'+ic("trash")+'মুছে ফেলুন</button>'); return; }
  if(a === "rm2"){ var to = ($("#kcTo") || {}).value; if(to) P.forEach(function(p){ if(p.cat === c.id) p.cat = to; });
    CATS.splice(i, 1); reindex(); aCloseDrawer(); logA("Category deleted", c.en); aSaved("ক্যাটাগরি মোছা হয়েছে", c.bn); aRender(); }
});

// ---------- footer pages: the shop can add its own ----------
PAGEFN.pages = function(){
  var pgs = pagesCfg(), ks = Object.keys(pgs), own = ks.filter(function(k){ return !DEF_PAGES[k]; }), ttl = function(k, l){ return (pgs[k].title && pgs[k].title[l]) || (DEF_PAGES[k] ? T[l][Object.keys(PAGE_KEYS).filter(function(x){ return PAGE_KEYS[x] === k; })[0]] : k); };
  return '<div class="khelp">'+ic("info")+'<div><b>ফুটারের পেজ</b><p>লাইনের শুরুতে <b>## </b> দিলে শিরোনাম, <b>- </b> দিলে তালিকা হয়। {phone} {email} {addr} {brand} {inside} {outside} {free} লিখলে দোকানের তথ্য নিজে থেকে বসে।</p></div></div><div class="addrow"><button class="btn b-em sm" data-kpg="add"'+(own.length > 11 ? ' disabled' : '')+'>'+ic("plus")+'নতুন পেজ</button></div><section class="card2"><div class="pglist">'
    + ks.map(function(k){ var pg = pgs[k]; return '<div class="pgrow"><span class="pgic">'+ic("list")+'</span><span class="pgn"><b>'+esc(ttl(k, "bn"))+'</b><small>'+esc(ttl(k, "en"))+(DEF_PAGES[k] ? '' : ' · আপনার যোগ করা')+'</small></span><label class="sw2" title="ফুটারে দেখাও"><input type="checkbox" data-pgon="'+esc(k)+'"'+(pg.on !== false ? ' checked' : '')+'><i></i><span class="hide-sm">'+(pg.on !== false ? 'Shown' : 'Hidden')+'</span></label><button class="btn b-out sm" data-pgedit="'+esc(k)+'">'+ic("edit")+'বদলান</button></div>'; }).join("") + '</div></section>';
};
function aPageEdit(k){
  var pg = pagesCfg()[k], tt = pg.title || {}, tk = Object.keys(PAGE_KEYS).filter(function(x){ return PAGE_KEYS[x] === k; })[0];
  aOpenDrawer("Page · " + (tt.bn || (tk ? T.bn[tk] : k)), '<div class="fs"><div class="two"><label class="fld">পেজের নাম · বাংলা<input type="text" maxlength="60" data-pgt="bn" value="'+esc(tt.bn || "")+'" placeholder="'+esc(tk ? T.bn[tk] : "")+'"></label><label class="fld">পেজের নাম · English<input type="text" maxlength="60" data-pgt="en" value="'+esc(tt.en || "")+'" placeholder="'+esc(tk ? T.en[tk] : "")+'"></label></div><div class="two"><label class="fld">লেখা · বাংলা<textarea rows="15" data-pgf="bn">'+esc((pg.body || {}).bn || "")+'</textarea></label><label class="fld">লেখা · English<textarea rows="15" data-pgf="en">'+esc((pg.body || {}).en || "")+'</textarea></label></div><p class="khint top">## শিরোনাম · - তালিকা · {phone} {email} {addr} {brand} {inside} {outside} {free}</p></div>',
    (DEF_PAGES[k] ? '<button class="btn b-out sm" data-pgreset="'+esc(k)+'">শুরুর লেখা আনুন</button>' : '<button class="btn b-out sm pdel" data-kpg="rm" data-k2="'+esc(k)+'">'+ic("trash")+'পেজটা মুছুন</button>')+'<button class="btn b-em sm push" data-pgsave="'+esc(k)+'">'+ic("check")+'সেভ করুন</button>', true);
}
function pgCollect(k){ var pg = pagesCfg()[k]; pg.body = pg.body || bi0(); $$('#aDrawer [data-pgf]').forEach(function(el){ pg.body[el.dataset.pgf] = el.value; }); var tt = bi0(); $$('#aDrawer [data-pgt]').forEach(function(el){ tt[el.dataset.pgt] = el.value.trim(); }); if(tt.bn || tt.en) pg.title = {bn:tt.bn || tt.en, en:tt.en || tt.bn}; else delete pg.title; return pg; }
$("#admin").addEventListener("click", function(e){
  var b = e.target.closest("[data-kpg]"); if(!b) return;
  if(b.dataset.kpg === "add"){ var k = newId("page-"); pagesCfg()[k] = {on:true, title:bi0("নতুন পেজ", "New page"), body:bi0("এখানে লিখুন।", "Write here.")}; saveDB(); aRender(); aPageEdit(k); return; }
  if(b.dataset.confirm !== "1"){ b.dataset.confirm = "1"; b.textContent = "নিশ্চিত হলে আবার চাপুন"; return; }
  delete pagesCfg()[b.dataset.k2]; aCloseDrawer(); aSaved("পেজ মোছা হয়েছে", ""); aRender();
});

// ---------- 5. visitors ----------
POPK.unshift([/^ভিজিট/, "eye", "Visitor · ভিজিটর"], [/ক্যাটাগরি|মুছবেন/, "grid", "Category · ক্যাটাগরি"], [/^দুই ধাপের/, "shield", "Security · নিরাপত্তা"]);
var IV = {from:"", to:"", days:7, src:"", cc:"", d:null, err:""};
var SRCN = {facebook:"Facebook", instagram:"Instagram", messenger:"Messenger", whatsapp:"WhatsApp", tiktok:"TikTok", youtube:"YouTube", google:"Google", telegram:"Telegram", bing:"Bing", twitter:"X (Twitter)", pinterest:"Pinterest", linkedin:"LinkedIn", snapchat:"Snapchat", imo:"imo", viber:"Viber", email:"Email", sms:"SMS", direct:"সরাসরি এসেছে", website:"অন্য ওয়েবসাইট", chatgpt:"ChatGPT", "":"সরাসরি এসেছে"};
var DEVN = {phone:"ফোন", tablet:"ট্যাবলেট", computer:"কম্পিউটার", "":"অজানা"};
var FLDN = {name:"নাম", phone:"ফোন নম্বর", wa:"WhatsApp নম্বর", district:"জেলা", area:"এলাকা / থানা", po:"পোস্ট অফিস", addr:"ঠিকানা", note:"নোট", pay:"পেমেন্ট", trx:"TrxID", coupon:"কুপন", "":"ফর্ম খুলে কিছু লেখেনি"};
var EVN = {page:"সাইটে ঢুকেছে", view:"পণ্য দেখেছে", add:"ব্যাগে নিয়েছে", remove:"ব্যাগ থেকে সরিয়েছে", bag:"ব্যাগ খুলেছে", checkout:"অর্ডারের ফর্ম খুলেছে", field:"ফর্মে লিখেছে", error:"ফর্মে ভুল দেখিয়েছে", place:"অর্ডার বোতাম চেপেছে", order:"অর্ডার করেছে", ordered:"অর্ডার করেছে", search:"খুঁজেছে", cat:"ক্যাটাগরি দেখেছে", sec:"এই অংশ পর্যন্ত দেখেছে", photo:"আরেকটা ছবি দেখেছে", size:"সাইজ বেছেছে", wa:"WhatsApp-এ চাপ দিয়েছে", call:"ফোনে চাপ দিয়েছে", wish:"পছন্দে রেখেছে", video:"ভিডিও দেখেছে", lang:"ভাষা বদলেছে", fit:"সাইজ মিলিয়েছে", track:"অর্ডার খুঁজেছে", link:"বাইরের লিংকে গেছে"};
var STEPN = ["","শুধু ঢুকেছে","পণ্য দেখেছে","ব্যাগে নিয়েছে","ফর্ম খুলেছে","ফর্মে লিখেছে","অর্ডার চেপেছে","অর্ডার করেছে"];
var regionBn = null; try{ regionBn = new Intl.DisplayNames(["bn","en"], {type:"region"}); }catch(x){}
function ccName(c){ if(!/^[A-Z]{2}$/.test(c || "")) return "অজানা"; try{ return regionBn.of(c); }catch(x){ return c; } }
function srcName(s){ return SRCN[s] !== undefined ? SRCN[s] : s; }
function durT(s){ s = +s || 0; return s < 60 ? s + " সেকেন্ড" : Math.round(s / 60) + " মিনিট"; }
function secName(id){ if(id === "slider") return "স্লাইডার"; var s = ((cfg.home || {}).sections || []).filter(function(x){ return x.id === id; })[0]; return s ? (s.h || {}).bn || (KTYPE[s.type] || [s.type])[0] : id; }
function prodName(id){ return BY[id] ? BY[id].bn || BY[id].en : id ? "মুছে ফেলা পণ্য" : ""; }
var dayStr = function(d){ return new Date(d.getTime() + 6 * 36e5).toISOString().slice(0, 10); };
function ivLoad(){
  var q = "?from=" + (IV.from || dayStr(new Date(Date.now() - (IV.days - 1) * 864e5))) + "&to=" + (IV.to || dayStr(new Date())) + (IV.src ? "&src=" + encodeURIComponent(IV.src) : "") + (IV.cc ? "&cc=" + IV.cc : ""), key = q;
  IV.key = key;
  api("GET", "/api/admin/insights" + q).then(function(d){ if(IV.key !== key) return; IV.d = d; IV.err = ""; if(A.page === "visitors") ivDraw(); }, function(e){ IV.err = errText(e); if(A.page === "visitors") ivDraw(); });
}
PAGES.visitors = {t:"Visitors", bn:"ভিজিটর", s:"কে কোথা থেকে এসেছে, কী দেখেছে, কোথায় আটকে গেছে", ic:"eye"};
PAGEFN.visitors = function(){ IV.d = null; setTimeout(ivLoad, 0); return '<div id="iv"><p class="empty2">আনা হচ্ছে…</p></div>'; };
function ivBars(list, name, o){
  o = o || {}; if(!list.length) return '<p class="empty2">এই সময়ে কিছু নেই।</p>';
  var max = Math.max.apply(null, list.map(function(r){ return r.n; }));
  return '<table class="ivb"><thead><tr><th>'+(o.h || "")+'</th><th></th><th class="r">'+(o.nh || "ভিজিট")+'</th>'+(o.o ? '<th class="r">অর্ডার</th>' : '')+'</tr></thead><tbody>' + list.map(function(r){ var nm2 = name(r); return '<tr title="'+esc(nm2)+': '+r.n+'"><td>'+(o.f && r.k ? '<button class="lnkbtn" data-iv="'+o.f+'" data-v="'+esc(r.k)+'" title="শুধু এটা দেখুন">'+esc(nm2)+'</button>' : esc(nm2))+'</td><td class="ivbar"><i style="width:'+Math.max(2, r.n / max * 100).toFixed(1)+'%"></i></td><td class="r"><b>'+r.n+'</b></td>'+(o.o ? '<td class="r">'+r.o+'</td>' : '')+'</tr>'; }).join("") + '</tbody></table>';
}
function ivDays(d){
  var m = {}, ds = [], s = new Date(d.from), i; d.perDay.forEach(function(x){ m[x.d] = x; });
  for(i = 0; i < d.days && i < 400; i++){ var k = dayStr(new Date(s.getTime() + i * 864e5)); ds.push(m[k] || {d:k, n:0, o:0}); }
  var max = Math.max.apply(null, ds.map(function(x){ return x.n; }).concat(4)), lab = Math.ceil(ds.length / 7);
  return '<div class="ivd" style="--n:'+ds.length+'">'+ds.map(function(x, j){ var t2 = x.d.slice(8) + "/" + x.d.slice(5, 7); return '<button type="button" class="ivc" data-tip="'+t2+': '+x.n+' ভিজিট, '+x.o+' অর্ডার" aria-label="'+t2+': '+x.n+' ভিজিট, '+x.o+' অর্ডার">'+(x.n === max || ds.length < 9 && x.n ? '<b>'+x.n+'</b>' : '')+'<i style="height:'+(x.n / max * 100).toFixed(1)+'%"></i><span>'+(j % lab === 0 ? t2 : '')+'</span></button>'; }).join("")+'</div>';
}
function ivDraw(){
  var box = $("#iv"), d = IV.d; if(!box) return;
  if(!d){ box.innerHTML = '<p class="empty2">'+esc(IV.err || "আনা হচ্ছে…")+'</p>'; return; }
  var n = d.now, pv = d.prev, S = SITE().track || {}, chg = function(a, b){ if(!b) return ''; var p = Math.round((a - b) / b * 100); return '<small class="'+(p >= 0 ? "up" : "dn")+'">'+(p >= 0 ? "▲ " : "▼ ")+Math.abs(p)+'% আগের '+d.days+' দিনের চেয়ে</small>'; };
  var kp = function(ic2, l, v, x){ return '<div class="kpi"><span class="ki">'+ic(ic2)+'</span><span class="kl">'+l+'</span><b>'+v+'</b>'+(x || '')+'</div>'; };
  var steps = [["সাইটে ঢুকেছে", n.visits],["পণ্য দেখেছে", n.s2],["ব্যাগে নিয়েছে", n.s3],["অর্ডারের ফর্ম খুলেছে", n.s4],["ফর্মে লিখেছে", n.s5],["অর্ডার বোতাম চেপেছে", n.s6],["অর্ডার হয়েছে", n.s7]], worst = 0, wl = 0;
  steps.forEach(function(s, i){ if(i && steps[i - 1][1] >= 5){ var l = 1 - s[1] / steps[i - 1][1]; if(l > wl){ wl = l; worst = i; } } });
  var tips = ["","অনেকে ঢুকে কোনো পণ্যে চাপ দিচ্ছে না। স্লাইডার আর প্রথম অংশে জনপ্রিয় পণ্য রাখুন।","পণ্য দেখে ব্যাগে নিচ্ছে না। দাম, ছবি আর সাইজের তথ্য দেখুন।","ব্যাগে নিয়ে ফর্ম খুলছে না। ডেলিভারি চার্জ একটা কারণ হতে পারে।","ফর্ম খুলে লিখছে না। ক্যাশ অন ডেলিভারির কথা পরিষ্কার লেখা আছে কি না দেখুন।","লিখতে লিখতে থেমে যাচ্ছে। নিচে দেখুন কোন ঘরে আটকেছে।","বোতাম চেপেও অর্ডার হয়নি। নিচের ভুলগুলো দেখুন।"];
  var opts = function(list, sel, all, nm2){ return '<option value="">'+all+'</option>'+list.filter(function(r){ return r.k; }).map(function(r){ return '<option value="'+esc(r.k)+'"'+(r.k === sel ? ' selected' : '')+'>'+esc(nm2(r.k))+'</option>'; }).join(""); };
  var srcs = d.sources.some(function(r){ return r.k === IV.src; }) || !IV.src ? d.sources : [{k:IV.src}].concat(d.sources), ccs = d.countries.some(function(r){ return r.k === IV.cc; }) || !IV.cc ? d.countries : [{k:IV.cc}].concat(d.countries);
  var dev = d.devices.reduce(function(a, r){ return a + r.n; }, 0) || 1;
  box.innerHTML = '<div class="ivf"><span class="kseg">'+[[1,"আজ"],[7,"৭ দিন"],[30,"৩০ দিন"],[90,"৯০ দিন"]].map(function(x){ return '<button data-iv="days" data-v="'+x[0]+'" aria-pressed="'+(!IV.from && IV.days === x[0])+'">'+x[1]+'</button>'; }).join("")+'</span><label>থেকে <input type="date" data-ivd="from" value="'+(IV.from || dayStr(new Date(d.from)))+'"></label><label>পর্যন্ত <input type="date" data-ivd="to" value="'+(IV.to || dayStr(new Date(new Date(d.to).getTime() - 1)))+'"></label><select data-ivd="src" aria-label="কোন অ্যাপ">'+opts(srcs, IV.src, "সব অ্যাপ", srcName)+'</select><select data-ivd="cc" aria-label="কোন দেশ">'+opts(ccs, IV.cc, "সব দেশ", ccName)+'</select><span class="ivl"><i></i>এখন সাইটে <b>'+d.live+'</b> জন</span></div>'
    + (S.on === false ? '<p class="note2">'+ic("info")+'<span>ট্র্যাকিং এখন বন্ধ, তাই নতুন কিছু জমছে না। নিচ থেকে চালু করুন।</span></p>' : '')
    + (!n.visits ? '<section class="card2"><p class="empty2">এই সময়ে কোনো ভিজিট নেই। সাইটে কেউ ঢুকলেই এখানে দেখাবে।</p></section>' : '')
    + '<div class="kpis">'+kp("users", "মানুষ", n.people, chg(n.people, pv.people))+kp("eye", "ভিজিট", n.visits, '<small>'+n.fresh+' জন নতুন</small>')+kp("bag", "অর্ডার", n.s7, chg(n.s7, pv.s7))+kp("check", "১০০ ভিজিটে অর্ডার", n.visits ? (n.s7 / n.visits * 100).toFixed(1) : "0")+kp("cash", "বিক্রি", amt(n.value), '<small>ভিজিট থেকে আসা অর্ডার</small>')+kp("clock", "গড়ে থাকে", durT(n.dur))+'</div>'
    + '<div class="g2"><section class="card2"><div class="ch"><h3>'+ic("route")+'কোথায় গিয়ে থেমে যায়</h3><span>প্রতি ধাপে কত জন এগিয়েছে</span></div><ol class="ivs">'+steps.map(function(s, i){ var lost = i ? steps[i - 1][1] - s[1] : 0; return '<li'+(i === worst && wl > .3 ? ' class="worst"' : '')+'><span>'+s[0]+'</span><span class="ivbar"><i style="width:'+(n.visits ? s[1] / n.visits * 100 : 0).toFixed(1)+'%"></i></span><b>'+s[1]+'</b><small>'+(lost > 0 ? lost + " জন এখানে থেমেছে" : "")+'</small></li>'; }).join("")+'</ol>'+(worst && wl > .3 ? '<p class="kwarn">'+ic("info")+'<span><b>সবচেয়ে বেশি মানুষ হারাচ্ছে এখানে:</b> '+tips[worst]+'</span></p>' : '')+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("info")+'ফর্মে আটকে যাওয়া</h3><span>অর্ডার না করে শেষ যে ঘরে ছিল</span></div>'+ivBars(d.stuckField, function(r){ return FLDN[r.k] || r.k; }, {h:"ঘর", nh:"জন"})+(d.stuckErr.length ? '<div class="ch"><h3>যে ভুল দেখিয়েছে</h3></div>'+ivBars(d.stuckErr, function(r){ return r.k.split(",").map(function(x){ return FLDN[x] || x; }).join(", "); }, {h:"ভুল", nh:"জন"}) : '')+'</section></div>'
    + '<section class="card2"><div class="ch"><h3>'+ic("chart")+'প্রতিদিনের ভিজিট</h3><span>কোনো দিনে চাপ দিলে সংখ্যা দেখাবে</span></div>'+ivDays(d)+'</section>'
    + '<div class="g2 n2"><section class="card2"><div class="ch"><h3>'+ic("share")+'কোন অ্যাপ থেকে এসেছে</h3><span>নামে চাপ দিলে শুধু সেটা দেখাবে</span></div>'+ivBars(d.sources, function(r){ return srcName(r.k); }, {h:"অ্যাপ", o:1, f:"src"})+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("globe")+'কোন দেশ থেকে</h3></div>'+ivBars(d.countries, function(r){ return ccName(r.k); }, {h:"দেশ", o:1, f:"cc"})+(d.cities.length ? '<div class="ch"><h3>শহর</h3><span>ইন্টারনেট থেকে অনুমান, পুরো ঠিক না-ও হতে পারে</span></div>'+ivBars(d.cities, function(r){ return r.k; }, {h:"শহর", o:1}) : '')+'</section></div>'
    + '<section class="card2 flush"><div class="ch pad"><h3>'+ic("bag")+'কোন পণ্য দেখেছে</h3><span>দেখে কত জন ব্যাগে নিয়েছে</span></div>'+(d.products.length ? '<div class="tw"><table class="tb"><thead><tr><th>পণ্য</th><th class="r">দেখেছে</th><th class="r">ব্যাগে নিয়েছে</th><th class="r">হার</th></tr></thead><tbody>'+d.products.map(function(r){ var p = BY[r.k]; return '<tr><td><span class="ivp">'+(p ? '<img src="'+esc(I(p.img))+'" alt="">' : '')+'<b>'+esc(prodName(r.k))+'</b></span></td><td class="r">'+r.views+'</td><td class="r">'+r.adds+'</td><td class="r">'+(r.views ? Math.round(r.adds / r.views * 100) : 0)+'%</td></tr>'; }).join("")+'</tbody></table></div>' : '<p class="empty2">এখনো কেউ পণ্য খোলেনি।</p>')+'</section>'
    + '<div class="g3"><section class="card2"><div class="ch"><h3>'+ic("search")+'কী খুঁজেছে</h3></div>'+(d.searches.length ? ivBars(d.searches, function(r){ return r.k + (r.nothing ? " (কিছু পায়নি)" : ""); }, {h:"লেখা", nh:"জন"})+(d.searches.some(function(r){ return r.nothing; }) ? '<p class="khint top">“কিছু পায়নি” মানে মানুষ এটা চায় কিন্তু আপনার দোকানে নেই, বা নাম আলাদা।</p>' : '') : '<p class="empty2">এখনো কেউ খোঁজেনি।</p>')+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("layers")+'হোম পেজের কতটা দেখে</h3></div>'+ivBars(d.sections, function(r){ return secName(r.k); }, {h:"অংশ", nh:"জন"})+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("phone")+'কী দিয়ে দেখে</h3></div>'+ivBars(d.devices, function(r){ return DEVN[r.k] || r.k; }, {h:"", nh:"ভিজিট"})+'<p class="mut sm2">'+d.devices.map(function(r){ return (DEVN[r.k] || r.k) + " " + Math.round(r.n / dev * 100) + "%"; }).join(" · ")+'</p></section></div>'
    + '<section class="card2 flush"><div class="ch pad"><h3>'+ic("users")+'শেষ ৪০টা ভিজিট</h3><span>চাপ দিলে ওই মানুষ কী কী করেছে ধাপে ধাপে দেখাবে</span></div><div class="tw"><table class="tb"><thead><tr><th>কখন</th><th>কোথা থেকে</th><th>দেশ</th><th>কতদূর গেছে</th><th>শেষে কোথায় ছিল</th><th class="r">সময়</th></tr></thead><tbody>'
    + d.recent.map(function(v, i){ return '<tr class="rw" data-iv="one" data-v="'+i+'" tabindex="0"><td>'+fdt(v.started_at)+(v.is_new ? '<small>নতুন</small>' : '<small>আগেও এসেছে</small>')+'</td><td><b>'+esc(srcName(v.src))+'</b><small>'+esc(DEVN[v.device] || v.device)+(v.campaign ? " · " + esc(v.campaign) : "")+'</small></td><td>'+esc(ccName(v.country))+'<small>'+esc(v.city || "")+'</small></td><td><span class="ivst s'+v.step+'">'+STEPN[v.step]+'</span></td><td>'+esc(ivLast(v))+'</td><td class="r">'+durT(v.dur)+'</td></tr>'; }).join("")+'</tbody></table></div></section>'
    + '<div class="g2 n2"><section class="card2"><div class="ch"><h3>'+ic("share")+'পোস্টের জন্য আলাদা লিংক</h3><span>কোন পোস্ট থেকে অর্ডার এলো জানতে</span></div><p class="khint top">Facebook-এর প্রতিটা পোস্টে বা বিজ্ঞাপনে আলাদা নাম দিয়ে লিংক বানিয়ে দিন। তখন নিচে দেখাবে কোন পোস্ট থেকে কয়টা অর্ডার।</p><div class="two"><label class="fld">কোথায় দেবেন<select id="lkS">'+["facebook","instagram","whatsapp","messenger","tiktok","youtube","telegram"].map(function(x){ return '<option value="'+x+'">'+SRCN[x]+'</option>'; }).join("")+'</select></label><label class="fld">পোস্টের নাম (ইংরেজিতে)<input type="text" id="lkC" maxlength="40" placeholder="eid-post-1"></label></div><label class="fld">কোন পাতা খুলবে<select id="lkP"><option value="/">হোম পেজ</option>'+CATS.map(function(c){ return '<option value="'+esc(catHref(c.id))+'">'+esc(c.bn)+'</option>'; }).join("")+PL().map(function(p){ return '<option value="'+esc(pHref(p))+'">'+esc(p.bn || p.en)+'</option>'; }).join("")+'</select></label><div class="lkr"><input type="text" id="lkO" readonly aria-label="লিংক"><button class="btn b-em sm" data-iv="copy">'+ic("copy")+'কপি</button></div>'
    + (d.camps.length ? '<div class="ch"><h3>পোস্ট অনুযায়ী</h3></div>'+ivBars(d.camps, function(r){ return r.k + " · " + srcName(r.src); }, {h:"পোস্ট", o:1}) : '')+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("shield")+'ট্র্যাকিং সেটিং</h3></div>'+(canDo("settings", true) ? xsw("ভিজিটর ট্র্যাকিং চালু", "track.on", S.on !== false)+xin("কত দিনের তথ্য রাখবে", "track.days", S.days || 180, "number", ' min="7" max="365" data-num="1"') : '')+'<ul class="chk2"><li>'+ic("check")+'কারো নাম বা IP নম্বর এখানে জমা হয় না।</li><li>'+ic("check")+'আপনি নিজে অ্যাডমিনে ঢুকলে সেটা গোনা হয় না।</li><li>'+ic("check")+'রোবট আর গুগলের বট বাদ যায়।</li><li>'+ic("info")+'কেউ ব্রাউজারে ট্র্যাকিং বন্ধ রাখলে তাকে গোনা হয় না, তাই সংখ্যা আসলের চেয়ে একটু কম হতে পারে।</li></ul></section></div>';
  lkMake();
}
function ivLast(v){ if(v.step >= 7) return "অর্ডার " + v.order_ref; if(v.last_err && v.step > 3) return "ভুল: " + v.last_err.split(",").map(function(x){ return FLDN[x] || x; }).join(", "); if(v.step >= 5 && v.last_field) return "ফর্মের ঘর: " + (FLDN[v.last_field] || v.last_field); if(v.last_pid) return prodName(v.last_pid); if(v.last_sec) return secName(v.last_sec); return EVN[v.last_ev] || ""; }
function lkMake(){ var o = $("#lkO"); if(!o) return; var c = $("#lkC").value.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, ""), dom = String((DB.settings.store || {}).domain || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, ""); o.value = (dom ? "https://" + dom : location.origin) + $("#lkP").value + "?utm_source=" + $("#lkS").value + (c ? "&utm_campaign=" + c : ""); }
function ivOne(v){
  aOpenDrawer("ভিজিট · " + srcName(v.src) + " · " + ccName(v.country), '<p class="empty2">আনা হচ্ছে…</p>', "", true);
  api("GET", "/api/admin/insights/" + v.id).then(function(r){
    var last = 0, rows = r.events.map(function(x){ var w = x.pid && x.pid !== "none" ? prodName(x.pid) : "", val = x.val;
      if(x.ev === "sec") val = secName(val); else if(x.ev === "field") val = FLDN[val] || val; else if(x.ev === "error") val = val.split(",").map(function(k){ return FLDN[k] || k; }).join(", "); else if(x.ev === "cat") val = CAT[val] ? CAT[val].bn : /^age:/.test(val) ? "বয়স " + val.slice(4) : val === "all" ? "সব" : val === "sale" ? "অফার" : val; else if(x.ev === "photo") val = "";
      if(x.ev === "search" && x.pid === "none") val += " (কিছু পায়নি)";
      var gap = last ? Math.round((x.at - last) / 1000) : 0; last = x.at;
      return '<li class="e-'+esc(x.ev)+'"><time>'+new Date(x.at).toLocaleTimeString("en-GB", {timeZone:"Asia/Dhaka", hour:"2-digit", minute:"2-digit", second:"2-digit"})+'</time><span><b>'+(EVN[x.ev] || esc(x.ev))+'</b>'+([w, val].filter(Boolean).length ? '<small>'+esc([w, val].filter(Boolean).join(" · "))+'</small>' : '')+(gap > 60 ? '<em>'+durT(gap)+' পরে</em>' : '')+'</span></li>'; });
    $("#adB").innerHTML = '<div class="fs"><div class="ivm">'+[["এসেছে", fdt(v.started_at)],["কোথা থেকে", srcName(v.src) + (v.campaign ? " · " + v.campaign : "")],["দেশ", ccName(v.country) + (v.city ? ", " + v.city : "")],["যন্ত্র", (DEVN[v.device] || v.device) + " " + (v.os || "")],["কতক্ষণ ছিল", durT(v.dur)],["মোট এসেছে", r.visits + " বার"],["কতদূর গেছে", STEPN[v.step]]].map(function(x){ return '<div><small>'+x[0]+'</small><b>'+esc(x[1])+'</b></div>'; }).join("")+'</div></div><ol class="ivt">'+rows.join("")+'</ol>';
  }, function(e){ $("#adB").innerHTML = '<p class="empty2">'+esc(errText(e))+'</p>'; });
}
$("#admin").addEventListener("click", function(e){
  var b = e.target.closest("[data-iv]"), a = b && b.dataset.iv; if(!b) return;
  if(a === "days"){ IV.days = +b.dataset.v; IV.from = IV.to = ""; ivLoad(); }
  else if(a === "src" || a === "cc"){ IV[a] = b.dataset.v; ivLoad(); $("#aMain").scrollTop = 0; window.scrollTo(0, 0); }
  else if(a === "one") ivOne(IV.d.recent[+b.dataset.v]);
  else if(a === "copy"){ var o = $("#lkO"); o.select(); (navigator.clipboard ? navigator.clipboard.writeText(o.value) : Promise.reject()).then(function(){ toast("লিংক কপি হয়েছে", "এবার পোস্টে বসান"); }, function(){ document.execCommand("copy"); toast("লিংক কপি হয়েছে", ""); }); }
});
$("#admin").addEventListener("keydown", function(e){ if(e.key === "Enter" && e.target.matches && e.target.matches('tr[data-iv="one"]')) ivOne(IV.d.recent[+e.target.dataset.v]); });
$("#admin").addEventListener("change", function(e){ var k = e.target.dataset.ivd; if(k){ IV[k] = e.target.value; if(k === "from" && !IV.to) IV.to = dayStr(new Date()); if(k === "to" && !IV.from && IV.d) IV.from = dayStr(new Date(IV.d.from)); ivLoad(); return; } if(/^lk[SP]$/.test(e.target.id)) lkMake(); });
$("#admin").addEventListener("input", function(e){ if(e.target.id === "lkC") lkMake(); });

// ---------- 6. security ----------
var SEI = null;
PAGES.security = {t:"Security", bn:"নিরাপত্তা", s:"দুই ধাপের লগইন, কোন কোন যন্ত্রে লগইন আছে, ব্যাকআপ", ic:"shield"};
PAGEFN.security = function(){ SEI = null; api("GET", "/api/admin/security").then(function(r){ SEI = r; seDraw(); }, function(e){ var b = $("#sei"); if(b) b.innerHTML = '<p class="empty2">'+esc(errText(e))+'</p>'; }); return '<div id="sei"><p class="empty2">আনা হচ্ছে…</p></div>'; };
function uaName(u){ var o = /iPhone|iPad/.test(u) ? "iPhone / iPad" : /Android/.test(u) ? "Android ফোন" : /Windows/.test(u) ? "Windows কম্পিউটার" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "অজানা যন্ত্র", b = /Edg\//.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /OPR\//.test(u) ? "Opera" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : ""; return o + (b ? " · " + b : ""); }
function seDraw(){
  var b = $("#sei"), s = SEI; if(!b || !s) return;
  b.innerHTML = '<div class="g2 n2"><section class="card2"><div class="ch"><h3>'+ic("lock")+'দুই ধাপের লগইন</h3><span class="ivst '+(s.twofa ? "s7" : "s1")+'">'+(s.twofa ? "চালু আছে" : "বন্ধ")+'</span></div><p>কেউ আপনার পাসওয়ার্ড জেনে গেলেও আপনার ফোনের কোড ছাড়া ঢুকতে পারবে না।</p>'
    + (s.twofa ? '<p class="mut sm2">বাকি জরুরি কোড: <b>'+s.codesLeft+'টা</b>'+(s.codesLeft < 3 ? '। কম হয়ে গেছে, বন্ধ করে আবার চালু করলে নতুন কোড পাবেন।' : '')+'</p><label class="fld">বন্ধ করতে পাসওয়ার্ড দিন<input type="password" id="seP" autocomplete="current-password"></label><button class="btn b-out sm" data-se="off">বন্ধ করুন</button>'
      : '<ol class="kol"><li>ফোনে <b>Google Authenticator</b> অ্যাপ নামান (Play Store বা App Store থেকে, ফ্রি)।</li><li>নিচের বোতাম চাপুন, একটা QR ছবি আসবে।</li><li>অ্যাপের + চিহ্নে চাপ দিয়ে ছবিটা স্ক্যান করুন।</li><li>অ্যাপে যে ৬টা সংখ্যা দেখাবে সেটা বসান।</li></ol><button class="btn b-em sm" data-se="start">'+ic("shield")+'চালু করুন</button>')+'</section>'
    + '<section class="card2"><div class="ch"><h3>'+ic("check")+'নিরাপত্তার অবস্থা</h3></div><ul class="chk2"><li class="'+(s.twofa ? "" : "bad")+'">'+ic(s.twofa ? "check" : "info")+(s.twofa ? "দুই ধাপের লগইন চালু" : "দুই ধাপের লগইন চালু করুন, এটাই সবচেয়ে জরুরি")+'</li><li>'+ic("check")+'বারবার ভুল পাসওয়ার্ড দিলে লগইন কিছুক্ষণের জন্য বন্ধ হয়ে যায়</li><li>'+ic("check")+'পাসওয়ার্ড আর কোড লুকানো অবস্থায় জমা থাকে, কেউ পড়তে পারে না</li><li>'+ic("check")+'দাম আর স্টক সার্ভার নিজে যাচাই করে, ক্রেতা বদলাতে পারে না</li></ul><button class="btn b-out sm" data-se="pw">'+ic("lock")+'পাসওয়ার্ড বদলান</button></section></div>'
    + '<section class="card2 flush"><div class="ch pad"><h3>'+ic("phone")+'যে যন্ত্রগুলোতে লগইন আছে</h3>'+(s.sessions.length > 1 ? '<button class="btn b-out sm" data-se="others">অন্য সব যন্ত্র থেকে বের করুন</button>' : '')+'</div><div class="tw"><table class="tb"><thead><tr><th>যন্ত্র</th><th>IP</th><th>প্রথম লগইন</th><th>শেষ ব্যবহার</th><th></th></tr></thead><tbody>'+s.sessions.map(function(x){ return '<tr><td><b>'+esc(uaName(x.ua))+'</b>'+(x.me ? '<small>এই যন্ত্র</small>' : '')+'</td><td class="mono">'+esc(x.ip)+'</td><td>'+fdt(x.at)+'</td><td>'+fdt(x.seen)+'</td><td class="r">'+(x.me ? '' : '<button class="btn b-out sm" data-se="one" data-v="'+esc(x.id)+'">বের করুন</button>')+'</td></tr>'; }).join("")+'</tbody></table></div><p class="khint top pad">চেনেন না এমন যন্ত্র দেখলে সেটা বের করে দিন আর সাথে সাথে পাসওয়ার্ড বদলান।</p></section>'
    + (canDo("settings", true) && canDo("users", true) ? '<section class="card2"><div class="ch"><h3>'+ic("box")+'ব্যাকআপ</h3><span>পণ্য, অর্ডার, সেটিং আর লেখার একটা কপি</span></div><p class="khint top">মাসে একবার নামিয়ে নিরাপদ জায়গায় রাখুন। এতে ক্রেতাদের নাম আর ফোন নম্বর থাকে, তাই কাউকে দেবেন না। ছবিগুলো এতে থাকে না।</p><a class="btn b-out sm" href="/api/admin/backup" download>'+ic("box")+'ব্যাকআপ নামান</a></section>' : '');
}
function qrSVG(text){ var q = qrcode(0, "M"); q.addData(text); q.make(); var n = q.getModuleCount(), d = ""; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++) if(q.isDark(r, c)) d += "M" + (c + 3) + " " + (r + 3) + "h1v1h-1z"; return '<svg class="qr" viewBox="0 0 '+(n + 6)+' '+(n + 6)+'" role="img" aria-label="QR কোড" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h'+(n + 6)+'v'+(n + 6)+'H0z"/><path fill="#000" d="'+d+'"/></svg>'; }
$("#admin").addEventListener("click", function(e){
  var b = e.target.closest("[data-se]"); if(!b) return; var a = b.dataset.se, bad = function(x){ b.disabled = false; toast("হয়নি", errText(x)); };
  if(a === "pw"){ pwDrawer(); return; }
  b.disabled = true;
  if(a === "others" || a === "one") api("POST", "/api/admin/security/signout", a === "others" ? {others:true} : {id:b.dataset.v}).then(function(r){ SEI = r; seDraw(); toast("বের করে দেওয়া হয়েছে", ""); }, bad);
  else if(a === "off") api("POST", "/api/admin/security/2fa/off", {password:$("#seP").value}).then(function(){ toast("দুই ধাপের লগইন বন্ধ হয়েছে", ""); aRender(); }, bad);
  else if(a === "start") api("POST", "/api/admin/security/2fa/start", {}).then(function(r){ b.disabled = false; aOpenDrawer("দুই ধাপের লগইন চালু করুন", '<div class="fs"><p>Google Authenticator অ্যাপে + চেপে এই ছবিটা স্ক্যান করুন।</p>'+qrSVG(r.uri)+'<p class="mut sm2">স্ক্যান করতে না পারলে অ্যাপে “Enter a setup key” বেছে এটা লিখুন:<br><b class="mono key">'+esc(r.secret.replace(/(.{4})/g, "$1 ").trim())+'</b></p><label class="fld">অ্যাপে যে ৬টা সংখ্যা দেখাচ্ছে<input type="text" id="seC" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456"></label></div>', '<button class="btn b-em sm push" data-se="confirm">'+ic("check")+'চালু করুন</button>'); }, bad);
  else if(a === "confirm") api("POST", "/api/admin/security/2fa/confirm", {code:$("#seC").value.replace(/\D/g, "")}).then(function(r){ aRender(); $("#adB").innerHTML = '<div class="fs"><p><b>চালু হয়েছে।</b> নিচের জরুরি কোডগুলো কাগজে লিখে রাখুন। ফোন হারালে এগুলো দিয়ে ঢুকতে পারবেন। প্রতিটা একবার কাজ করে, আর এগুলো আর কখনো দেখাবে না।</p><div class="codes">'+r.codes.map(function(c){ return '<b class="mono">'+esc(c)+'</b>'; }).join("")+'</div></div>'; $("#adF").innerHTML = '<button class="btn b-em sm push" data-adclose>লিখে রেখেছি</button>'; }, bad);
  else b.disabled = false;
});

// ---------- 7. start ----------
NAV0.forEach(function(g){ if(g[0] === "Marketing" && g[1].indexOf("visitors") < 0) g[1].unshift("visitors"); if(g[0] === "Team" && g[1].indexOf("security") < 0) g[1].push("security"); });
AREA.visitors = "insights"; AREA.security = "dashboard";
PERMS2.insights = [["Super Admin","Administrator","Content Manager","Product Manager"],["Read-only Analyst"]];
Object.assign(PAGES.site, {t:"Homepage", bn:"হোম পেজ", s:"স্লাইডার, ছবি, লেখা, রং, সব অংশ এখান থেকে বদলান"});
// the page you came from keeps unsaved homepage changes; they are only a reminder away
var _aGo1 = aGo; aGo = function(p){ document.body.classList.remove("kpvon"); if(A.page === "site" && p !== "site" && kDirty()) toast("হোম পেজের বদল সেভ হয়নি", "ফিরে গিয়ে সেভ করতে পারবেন"); _aGo1(p); if(p === "site"){ kSize(); } };
function adminBoot(){
  renderAll(); showView(true);
  api("GET", "/api/admin/me").then(loadAdminData).then(function(){ renderAll(); afterLogin(); setTimeout(fillSizes, 6000); }, function(){});
}
