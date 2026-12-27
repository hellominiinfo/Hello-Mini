// =====================================================================
// THE CHILDREN'S SHOP — storefront
// Everything a visitor sees below comes from cfg (Admin → Homepage): the slider, the order of the
// sections, every text, picture and colour. Defaults live in parts/home_def.json.
// =====================================================================
var PREVIEW = /[?&]preview=1\b/.test(location.search) && window.parent !== window;
Object.assign(ICP, {
  up2:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  clock:'<circle class="d" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gift:'<rect class="d" x="4" y="10" width="16" height="10" rx="1.5"/><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
  ruler:'<rect class="d" x="8" y="2.5" width="8" height="19" rx="2"/><rect x="8" y="2.5" width="8" height="19" rx="2"/><path d="M8 7h3M8 11h4M8 15h3"/>'
});
Object.assign(SBG, {
  cocoa:{bg:"radial-gradient(60% 90% at 92% 12%,#C08D79 0,transparent 70%),radial-gradient(55% 70% at 0% 82%,#A9744F 0,transparent 72%),radial-gradient(70% 80% at 40% 40%,#7A4F48 0,transparent 80%),linear-gradient(160deg,#6E4A41,#4A2F2A)", glow:"transparent", label:"Cocoa · বাদামি"},
  rose:{bg:"radial-gradient(60% 90% at 80% 30%,#C79A95 0,transparent 72%),linear-gradient(150deg,#80504E,#9C6A66)", glow:"transparent", label:"Dusty rose · গোলাপি"},
  slate:{bg:"radial-gradient(60% 90% at 80% 30%,#98AAB1 0,transparent 72%),linear-gradient(150deg,#4C5E67,#6C808A)", glow:"transparent", label:"Slate blue · নীলচে ধূসর"},
  sage:{bg:"radial-gradient(60% 90% at 80% 30%,#A3B198 0,transparent 72%),linear-gradient(150deg,#53624C,#74836A)", glow:"transparent", label:"Sage · হালকা সবুজ"}
});
Object.assign(T.bn, {
  line_n:"{x}টি পণ্য", line_keep:"স্ক্রল করুন", line_keep_m:"পাশে টানুন", close_lab:"পুরো ছবি আর কাছের ছবির মাঝের হাতল",
  f_in:"ঢাকার ভিতরে", f_out:"ঢাকার বাইরে", f_free:"ঢাকায় ফ্রি ডেলিভারি", f_over:"{x}+ অর্ডারে",
  trk_h2:"আগে অর্ডার করেছেন?", trk_p2:"ডেলিভারি এখন কোথায়, যেকোনো সময় দেখুন।",
  age_on:"বয়স: {x}", age_clear:"সব বয়স দেখুন", age_empty:"এই বয়সের জন্য এখানে এখনো কিছু নেই।", yrs:"বছর",
  fit_lab:"বাচ্চার উচ্চতা", cm:"সেমি", fit_res:"সাইজ", fit_go:"এই সাইজের সব দেখুন", fit_note:"এটা সাধারণ মাপ। দুই সাইজের মাঝামাঝি হলে বড়টা নিন।",
  fit_open:"সাইজ মেলান", upto:"{x} সেমি পর্যন্ত", th_age:"বয়স", th_h:"উচ্চতা", th_c:"বুক", more:"আরও দেখুন", nav_more:"আরও", offer:"অফার", f_shop:"কেনাকাটা"
});
Object.assign(T.en, {
  line_n:"{x} pieces", line_keep:"Keep scrolling", line_keep_m:"Swipe", close_lab:"Handle between the full photo and the close-up",
  f_in:"Inside Dhaka", f_out:"Outside Dhaka", f_free:"Free inside Dhaka", f_over:"over {x}",
  trk_h2:"Already ordered?", trk_p2:"Check your delivery status anytime.",
  age_on:"Age: {x}", age_clear:"Show all ages", age_empty:"Nothing here for this age yet.", yrs:"yrs",
  fit_lab:"Child's height", cm:"cm", fit_res:"Size", fit_go:"See everything in this size", fit_note:"This is a general guide. Between two sizes, take the bigger one.",
  fit_open:"Find the size", upto:"up to {x} cm", th_age:"Age", th_h:"Height", th_c:"Chest", more:"Show more", nav_more:"More", offer:"Offers", f_shop:"Shop"
});
// any word of the shop can be replaced in Admin → Homepage → Words
var _t0 = t;
t = function(k){ var w = cfg && cfg.words && cfg.words[k]; return w && typeof w[L] === "string" && w[L] ? w[L] : _t0(k); };
var HOME = function(){ return cfg.home || (cfg.home = clone(HOME_DEF.home)); };
var tv = function(o){ return fillVars(tx(o)); };
var secOf = function(type){ return HOME().sections.filter(function(s){ return s.type === type; })[0] || {}; };

// ---------- pictures ----------
// the first shop's drawings are gone; anything that still names one shows a children's picture instead
var OLD_PIC = {b1:"k-floral", b2:"k-bow", b3:"k-pink", b4:"k-summer", b5:"k-floral", b6:"k-jacket", b7:"k-bow", n1:"k-floral", n2:"k-floral", n3:"k-summer", n4:"k-pink", n5:"k-blue", n6:"k-bunny", n7:"k-summer", n8:"k-bow", "x-hijab-teal":"k-blue", "x-womens":"k-jacket"};
var _I1 = I;
I = function(k){ k = OLD_PIC[k] || k; var u = _I1(k); return !adminMode && /^\/m\/[A-Za-z0-9]+$/.test(u) ? u + "?w=960" : u; };
/** One picture tag: uploaded photos come in three sizes and the browser takes the smallest that is sharp enough. */
function pic(ref, sizes, cls, more){
  ref = OLD_PIC[ref] || ref; if(!ref) return "";
  var up = /^\/m\/[A-Za-z0-9]+$/.test(ref), c = (cls ? cls + " " : "") + (isPhoto(ref) ? "kp" : "cutp");
  return '<img class="'+c+'" ' + (up ? 'src="'+ref+'?w=480" srcset="'+ref+'?w=480 480w, '+ref+'?w=960 960w, '+ref+'?w=1600 1600w" sizes="'+(sizes || "50vw")+'"' : 'src="'+esc(I(ref))+'"') + (more || ' loading="lazy" decoding="async"') + (/ alt=/.test(more || "") ? '' : ' alt=""') + '>';
}
// a photo fills its frame when its shape is close to the frame's; otherwise the whole photo is shown
function fitPhoto(im){
  if(!im.naturalWidth || !im.clientWidth || im.closest(".fit-contain-own")) return;
  var a = im.naturalWidth / im.naturalHeight, b = im.clientWidth / im.clientHeight; im.classList.toggle("fill", im.closest(".fit-cover") ? true : Math.max(a / b, b / a) < 1.2);
}
document.addEventListener("load", function(e){ if(e.target.tagName === "IMG" && e.target.classList.contains("kp")) fitPhoto(e.target); }, true);

// ---------- ages: one table drives the age row, the size finder, the size guide and the hints beside each size ----------
var AGES = [], AGE = {}, ageSel = "";
function syncAges(){ AGES = HOME().ages || []; AGE = {}; AGES.forEach(function(a){ AGE[a.id] = a; }); }
syncAges();
function plainSizes(root){
  var ids = Object.keys(AGE).filter(function(x){ return AGE[x][L] !== x; }); if(!ids.length) return;
  var re = new RegExp("(^|[^A-Za-z0-9-])(" + ids.map(function(x){ return x.replace(/[^A-Za-z0-9]/g, "\\$&"); }).join("|") + ")(?![A-Za-z0-9-])", "g");
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
  while((n = w.nextNode())){ var v = n.nodeValue.replace(re, function(m, a, s){ return a + AGE[s][L]; }); if(v !== n.nodeValue) n.nodeValue = v; }
}
["#bagBody","#trkRes","#toast"].forEach(function(s){ var el = $(s); if(el) new MutationObserver(function(){ plainSizes(el); }).observe(el, {childList:true, subtree:true, characterData:true}); });
function ageFits(p){ return !ageSel || p.sizes.indexOf(ageSel) > -1; }
function setAge(id, jump){ ageSel = id; if(id) tab = "all"; shown = 0; renderTabs(); renderGrids(); renderNav(); paintAges(); if(jump) toGrid(); }
function paintAges(){ $$(".ages .brick").forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.age === ageSel)); }); }
function toGrid(){ var g = $("#new"); if(g) g.scrollIntoView({behavior:reduce ? "auto" : "smooth", block:"start"}); }

// ---------- categories ----------
var catSlug = function(c){ return String(c.en || "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || c.id; };
var catShort = function(c){ return (c.short && c.short[L]) || c[L]; };
/** Categories the visitor sees: switched-off ones never; empty ones only while the shop is still filling up (or when the shop asks for them). */
function visCats(){
  var on = CATS.filter(function(c){ return c.on !== false; }), full = on.filter(function(c){ return PL().some(function(p){ return p.cat === c.id; }); }), m = secOf("cats").empty;
  return m === "show" ? on : m === "hide" ? full : full.length >= 3 ? full : on;
}
var catHref = function(id){ return CAT[id] ? "/c/" + encodeURIComponent(catSlug(CAT[id])) : "#new"; };
function renderNav(){
  var w = document.querySelector(".navbar .wrap"); if(!w) return;
  var sale = PL().some(off);
  w.innerHTML = (sale ? '<a class="nl offer'+(tab === "sale" ? ' on' : '')+'" href="#new" data-cat="sale"><span>'+esc(t("offer"))+'</span></a>' : '')
    + visCats().map(function(c){
      var ps = PL().filter(function(p){ return p.cat === c.id; }), href = catHref(c.id);
      return '<div class="nitem"><a class="nl'+(tab === c.id ? ' on' : '')+'" href="'+href+'" data-cat="'+c.id+'"><span class="nlt">'+esc(catShort(c))+'</span></a>'
        + (ps.length ? '<div class="mega" role="region" aria-label="'+esc(c[L])+'"><div class="mg-in"><div class="mg-hd"><span class="mg-big">'+pic(c.img, "160px")+'</span><div><b>'+esc(c[L])+'</b><small>'+esc(fill(t("items_n"), num(ps.length)))+' · '+esc(fill(t("from_s"), money(minOf(c.id))))+'</small><a class="btn b-gold mg-cta" href="'+href+'" data-cat="'+c.id+'">'+esc(t("nav_all"))+' '+ic("arrow")+'</a></div></div>'
          + '<div class="mg-ps">' + ps.slice(0, 4).map(function(p){ var o = off(p); return '<button class="mg-p" data-qv="'+p.id+'"><span class="mg-pi">'+(o ? '<i class="mg-off">-'+num(o)+'%</i>' : '')+pic(p.img || p.id, "160px")+'</span><span class="mg-pn">'+esc(nm(p))+'</span><span class="mg-pp">'+money(price(p))+(o ? ' <s>'+money(p.price)+'</s>' : '')+'</span></button>'; }).join("") + '</div></div></div>' : '')
        + '</div>';
    }).join("") + '<button class="nl nmore" data-openmenu>'+esc(t("nav_more"))+'</button>';
  fitNav();
}
// as many categories as fit beside the logo; the rest wait in the menu
function fitNav(){
  var nav = document.querySelector(".navbar"), w = nav && nav.querySelector(".wrap"); if(!w || !w.clientWidth) return;
  var its = [].slice.call(w.querySelectorAll(".nitem")); its.forEach(function(x){ x.classList.remove("hid"); }); nav.classList.remove("has-more");
  var over = function(){ var r = w.lastElementChild.offsetParent ? w.lastElementChild : [].filter.call(w.children, function(x){ return x.offsetParent; }).pop(); return r && r.getBoundingClientRect().right > nav.getBoundingClientRect().right - 26; };
  for(var i = its.length - 1; i > 0 && over(); i--){ its[i].classList.add("hid"); nav.classList.add("has-more"); }
}
window.addEventListener("resize", function(){ clearTimeout(fitNav.t); fitNav.t = setTimeout(fitNav, 120); });
document.addEventListener("click", function(e){ if(e.target.closest("[data-openmenu]")) openPanel($("#menu")); });
function renderMenu(){
  var S = DB.settings.store || {}, first = PL()[0] || {}, sale = PL().filter(off)[0];
  var rows = [{id:"all", lb:t("newin"), img:first.img}].concat(sale ? [{id:"sale", lb:t("offer"), img:sale.img}] : [], visCats().map(function(c){ return {id:c.id, lb:c[L], img:c.img}; }));
  $("#mnav").innerHTML = rows.map(function(c){ return '<a href="'+catHref(c.id)+'" data-cat="'+c.id+'"><span class="th">'+pic(c.img || "k-floral", "56px")+'</span><span class="ml">'+esc(c.lb)+'</span>'+ic("chevR")+'</a>'; }).join("")
    + '<div class="mlinks"><a href="#track" data-mtrack>'+ic("route")+esc(t("track"))+'</a><button type="button" data-mwish>'+ic("heart")+esc(t("wishlist"))+'</button>'
    + (S.phone ? '<a href="tel:'+esc(S.phone)+'">'+ic("call")+esc(S.phone)+'</a>' : '') + '<a href="#help" data-close>'+ic("info")+esc(t("help_l"))+'</a></div>';
}
renderCats = function(){
  var cs = visCats();
  $("#cats").style.setProperty("--n", Math.max(4, Math.min(7, cs.length)));
  $("#cats").innerHTML = cs.map(function(c){ return '<a class="cat" href="'+catHref(c.id)+'" data-cat="'+c.id+'"><span class="tile'+(isPhoto(c.img) ? ' ph' : '')+'"><span class="floaty">'+pic(c.img || "k-floral", "(max-width:860px) 36vw, 180px")+'</span></span><span><b>'+esc(c[L])+'</b></span></a>'; }).join("");
  railBtns();
};

// ---------- product cards and the main grid ----------
var pHref = function(p){ return "/p/" + encodeURIComponent(p.id); };
function pFit(p){ return p.fit === "cover" ? " fit-cover" : p.fit === "contain" ? " fit-contain-own" : ""; }
card = function(p){
  var o = off(p), on = !!wish[p.id], st = totalStock(p), known = p.sizes.filter(function(s){ return AGE[s]; });
  var ages = p.sizes.slice(0, 5).map(function(s){ var a = AGE[s]; return '<i>'+esc(a ? a.big[L] + (a.u.en === "months" ? " " + a.u[L] : "") : s)+'</i>'; }).join("");
  var yrs = known.length && AGE[known[known.length - 1]].u.en !== "months" ? '<em>'+esc(AGE[known[known.length - 1]].u[L] || t("yrs"))+'</em>' : '';
  return '<article class="card rv-me'+(isPhoto(p.img) ? ' has-photo' + pFit(p) : '')+(st ? '' : ' sold')+'" style="--fpos:'+posOf(p)+'">'
    + '<div class="stg"><a class="open" href="'+pHref(p)+'" data-qv="'+p.id+'" aria-label="'+esc(nm(p))+'"></a>'
    + (o ? '<span class="tag r">-'+num(o)+'%</span>' : '') + (p.isNew && !o ? '<span class="newt">'+esc(t("newtag"))+'</span>' : '') + (st ? '' : '<span class="soldt">'+esc(t("oos"))+'</span>')
    + '<span class="floaty">'+pic(p.img || p.id, "(max-width:860px) 46vw, 290px", "", ' alt="'+esc(nm(p))+'" loading="lazy" decoding="async"')+'</span>'
    + (p.video ? '<span class="vbadge" title="'+esc(t("pvideo"))+'">'+ic("play")+'</span>' : '')
    + '<button class="heart" data-wish="'+p.id+'" aria-pressed="'+on+'" aria-label="'+esc(t("wishlist"))+'">'+ic("heart")+'</button></div>'
    + '<div class="bd"><a class="nm" href="'+pHref(p)+'" data-qv="'+p.id+'">'+esc(nm(p))+'</a><div class="cages">'+ages+yrs+'</div>'
    + '<div class="prc"><span class="now">'+money(price(p))+'</span>'+(o ? '<s>'+money(p.price)+'</s>' : '')+'</div>'
    + '<button class="btn b-em add" '+(st ? 'data-add="'+p.id+'">'+ic("bag")+esc(t("add")) : 'disabled>'+esc(t("oos")))+'</button></div></article>';
};
/** New ones first, sold-out ones last. */
function sorted(list){ return list.map(function(p, i){ return [p, (totalStock(p) ? 0 : 1e6) + (p.isNew ? 0 : 1e3) + i]; }).sort(function(a, b){ return a[1] - b[1]; }).map(function(x){ return x[0]; }); }
listFor = function(id){ var A2 = PL(); return sorted(id === "all" ? A2 : id === "sale" ? A2.filter(off) : A2.filter(function(p){ return p.cat === id; })).filter(ageFits); };
tabLabel = function(id){ return id === "all" ? t("all") : id === "sale" ? t("sale") : catShort(CAT[id] || {}); };
renderTabs = function(){
  TABS = ["all"].concat(PL().some(off) ? ["sale"] : [], visCats().map(function(c){ return c.id; })); if(TABS.indexOf(tab) < 0) TABS.push(tab);
  if(tab !== "all" && tab !== "sale" && !CAT[tab]){ tab = "all"; TABS = TABS.filter(function(x){ return x === "all" || x === "sale" || CAT[x]; }); }
  $("#tabs").innerHTML = TABS.map(function(id){ return '<button class="tab" role="tab" aria-selected="'+(id === tab)+'" data-tab="'+id+'">'+esc(tabLabel(id))+'</button>'; }).join("");
};
var shown = 0;
renderGrids = function(){
  var l = listFor(tab), step = clampN(secOf("grid").max, 4, 60, 12), n = Math.max(step, shown);
  $("#newGrid").innerHTML = l.length ? l.slice(0, n).map(card).join("") : '<p class="empty">'+esc(t(ageSel ? "age_empty" : "empty_cat"))+'</p>';
  var m = $("#moreBtn"); m.hidden = l.length <= n; m.textContent = t("more") + " (" + num(Math.max(0, l.length - n)) + ")";
  var b = $("#ageBar"); b.hidden = !ageSel || !AGE[ageSel];
  if(!b.hidden) b.innerHTML = '<span>'+esc(fill(t("age_on"), AGE[ageSel][L]))+'</span><button data-age="">'+esc(t("age_clear"))+' '+ic("x")+'</button>';
  var wc = Object.keys(wish).filter(function(id){ return BY[id]; }).length; $("#wishCount").textContent = num(wc); $("#wishCount").hidden = !wc;
  observe();
};
$("#moreBtn").addEventListener("click", function(){ shown = Math.max(shown, clampN(secOf("grid").max, 4, 60, 12)) + 12; renderGrids(); });
var _setTab0 = setTab;
setTab = function(id){ shown = 0; if(ageSel){ ageSel = ""; paintAges(); } _setTab0(id); if(adminMode || PREVIEW) return;
  try{ history.replaceState(null, "", CAT[id] ? catHref(id) : "/"); document.title = CAT[id] ? CAT[id][L] + " — " + BRAND() : brandTitle(); }catch(x){} };

// ---------- slider ----------
var maxOff = function(){ return Math.max.apply(null, [0].concat(PL().map(off))); };
liveSlides = function(){ var l = cfg.slides.filter(function(s){ return s.on && (s.kind !== "offer" || maxOff() > 0 || PREVIEW); }); return l.length ? l : [Object.assign(clone(HOME_DEF.cfg.slides[1]), {link:"all"})]; };
// a slider made only of pictures takes the shape of its first picture, so nothing is empty above or below it
function heroShape(){
  var sl = $("#slider"), all = $$("#slides .sl"), im = sl.querySelector(".sl.pic img.full");
  if(!im || !im.naturalWidth || all.some(function(x){ return !x.classList.contains("pic"); })){ sl.style.removeProperty("--hh"); return; }
  sl.style.setProperty("--hh", Math.round(Math.min(window.innerHeight - 60, Math.max(300, sl.clientWidth * im.naturalHeight / im.naturalWidth))) + "px");
}
$("#slides").addEventListener("load", heroShape, true); window.addEventListener("resize", heroShape);
function facts(){ var d = cfg.delivery; return '<div class="facts"><span><b>'+money(d.inside)+'</b>'+esc(t("f_in"))+'</span><span><b>'+money(d.outside)+'</b>'+esc(t("f_out"))+'</span>'+(d.free ? '<span><b>'+esc(t("free"))+'</b>'+esc(fill(t("f_over"), money(d.free)))+'</span>' : '')+'</div>'; }
var _slide1 = slideHTML;
slideHTML = function(s, i){
  if(s.kind !== "offer"){
    var h = _slide1(s, i);
    if(!s.img) return h;
    h = h.replace('style="--bg', 'style="--pimg:url(\'' + esc(/^\/m\//.test(s.img) ? s.img + "?w=480" : I(s.img)) + '\');--bg');
    if(!/^\/m\//.test(s.img)) return h;
    var full = function(r){ return r + "?w=1600"; };
    return h.split(I(s.img)).join(full(s.img)).split(s.imgM ? I(s.imgM) : "\u0000").join(s.imgM ? s.imgM + "?w=960" : "");
  }
  var back = s.bgimg ? 'linear-gradient(rgba(40,24,20,.42),rgba(40,24,20,.5)),url(\'' + (/^\/m\//.test(s.bgimg) ? s.bgimg + "?w=" + (window.innerWidth > 760 ? 1600 : 960) : I(s.bgimg)) + '\') center/cover' : bgOf(s.bg).bg;
  return '<div class="sl offer'+(i === 0 ? ' on' : '')+'" style="--bg:'+esc(back)+'" role="group" aria-roledescription="slide" aria-label="'+(i+1)+'"><div class="copy"><span class="okick">'+esc(tv(s.pill))+'</span>'
    + '<h1 class="bigoff"><small>'+esc(tv(s.p))+'</small><span class="n">'+num(maxOff())+'</span><span class="r"><i>%</i><i>'+esc(tv(s.h))+'</i></span></h1>' + facts()
    + '<a class="ulink" href="#new" data-cat="'+esc(s.link)+'">'+esc(tv(s.btn))+'</a></div></div>';
};

// ---------- home sections ----------
function pickSrc(src, max){
  src = src || {}; var A2 = PL(), l;
  if(src.mode === "pick") return (src.ids || []).map(function(id){ return BY[id]; }).filter(function(p){ return p && p.status === "active"; });
  l = src.mode === "new" ? A2.filter(function(p){ return p.isNew; }) : src.mode === "top" ? A2.filter(function(p){ return p.top; }) : src.mode === "cat" ? A2.filter(function(p){ return p.cat === src.cat; }) : A2;
  return sorted(l).slice(0, clampN(src.max, 1, 30, max || 12));
}
var secHead = function(s, cls){ return tv(s.h) || tv(s.p) ? '<div class="'+(cls || "sech")+'">'+(tv(s.h) ? '<h2 class="h2x">'+esc(tv(s.h))+'</h2>' : '')+(tv(s.p) ? '<p class="subx">'+esc(tv(s.p))+'</p>' : '')+'</div>' : ''; };
var secBtn = function(s){ return tv(s.btn) ? '<a class="btn morebtn" style="display:inline-flex" href="'+catHref(s.link)+'" data-cat="'+esc(s.link || "all")+'">'+esc(tv(s.btn))+'</a>' : ''; };
/** Each function fills its section and returns false when there is nothing to show yet. */
var SEC = {
  ages:function(el, s){
    if(!AGES.length) return false;
    el.className = "sec agesec";
    el.innerHTML = '<div class="wrapx"><div class="ahead head"><h2>'+esc(tv(s.h))+'</h2><p>'+esc(tv(s.p))+'</p></div><div class="ages" style="--n:'+Math.min(8, AGES.length)+'">'
      + AGES.map(function(a){ return '<button class="brick" data-age="'+esc(a.id)+'" aria-pressed="'+(ageSel === a.id)+'"><span class="bk"><b>'+esc(a.big[L])+'</b><small>'+esc(a.u[L])+'</small></span></button>'; }).join("") + '</div></div>';
  },
  line:function(el, s){
    var ps = pickSrc(s.src, 12); if(ps.length < 3) ps = ps.concat(sorted(PL()).filter(function(p){ return ps.indexOf(p) < 0; })).slice(0, 12);
    var cs = ps.length < 6 ? visCats().slice(0, 8 - ps.length) : [];
    if(ps.length + cs.length < 2) return false;
    var i = 0, item = function(attr, tag, ref, em, lines){ var n = i++; return '<li><'+tag+' class="lit" '+attr+' style="--sw:'+(n % 2 ? 1 : -1)+';--dl:-'+(n * .7).toFixed(1)+'s"><i class="peg"></i><span class="lph'+(isPhoto(ref) ? ' ph' : '')+'">'+pic(ref, "250px")+em+'</span><i class="string"></i><span class="ltag">'+lines+'</span></'+tag+'></li>'; };
    el.className = "line";
    el.innerHTML = '<div class="lpin"><div class="wrapx lhead"><div><h2 class="h2x">'+esc(tv(s.h))+'</h2><p class="subx">'+esc(tv(s.p))+'</p></div><div class="lside">'+(tv(s.tag) ? '<span class="ribbon2">'+esc(tv(s.tag))+'</span>' : '')+'<a href="#new" data-cat="'+esc(s.link || "all")+'">'+esc(tv(s.btn))+'</a></div></div>'
      + '<div class="lview"><div class="ltrack"><svg class="rope" aria-hidden="true"><path/></svg><i class="post"></i><ul>'
      + ps.map(function(p){ var o = off(p); return item('data-qv="'+p.id+'"', "button", p.img || p.id, o ? '<em>'+esc(t("sale"))+'</em>' : '', '<span>'+esc(nm(p))+'</span><b>'+(o ? '<s>'+money(p.price)+'</s> ' : '')+money(price(p))+'</b>'); }).join("")
      + cs.map(function(c){ return item('href="'+catHref(c.id)+'" data-cat="'+c.id+'"', "a", c.img || "k-floral", '', '<b>'+esc(catShort(c))+'</b><span>'+esc(t("shopnow"))+'</span>'); }).join("")
      + '<li class="lend"><a href="#new" data-cat="all"><b>'+esc(tv(s.btn))+'</b><span>'+esc(fill(t("line_n"), num(PL().length)))+'</span></a></li></ul></div></div>'
      + '<div class="wrapx lprog" aria-hidden="true"><span></span><i><b></b></i></div></div>';
    var vp = el.querySelector(".lview");
    vp.addEventListener("scroll", function(){ moveLine(el); }, {passive:true});
    vp.addEventListener("focusin", function(e){ if(!el.classList.contains("pin")) return; vp.scrollLeft = 0; var li = e.target.closest("li"); if(li && e.target.matches(":focus-visible")) window.scrollTo(0, el.offsetTop + li.offsetLeft - 120); });
    later(function(){ sizeLine(el); });
  },
  rail:function(el, s){
    var ps = pickSrc(s.src, 9); if(ps.length < 4) ps = ps.concat(sorted(PL()).filter(function(p){ return ps.indexOf(p) < 0; })).slice(0, 7);
    if(ps.length < 4) return false;
    el.className = "railsec";
    el.innerHTML = '<h2 class="railh">'+[tv(s.h), tv(s.p)].filter(Boolean).map(function(x){ return '<span>'+esc(x)+'</span>'; }).join("")+'</h2><div class="rod"></div><div class="rtrk">'
      + ps.map(function(p){ return '<button class="rit" data-qv="'+p.id+'"><svg class="hook" viewBox="0 0 40 54" aria-hidden="true"><path d="M20 54V30c0-6 8-7 8-15a8.5 8.5 0 0 0-17 0"/></svg><span class="rtag">'+money(price(p))+'</span><span class="rph'+(isPhoto(p.img) ? ' ph' : '')+'">'+pic(p.img || p.id, "(max-width:860px) 42vw, 280px")+'</span><span class="rnm">'+esc(nm(p))+'</span></button>'; }).join("")
      + '</div><div class="rdots">'+ps.map(function(_, i){ return '<button data-rd="'+i+'" aria-label="'+(i + 1)+'"></button>'; }).join("")+'</div>';
    var r = el.querySelector(".rtrk");
    r.addEventListener("scroll", function(){ paintRail(el); }, {passive:true});
    el.querySelector(".rdots").addEventListener("click", function(e){ var b = e.target.closest("[data-rd]"); if(b) railTo(el, +b.dataset.rd); });
    later(function(){ railTo(el, Math.min(3, ps.length >> 1), true); paintRail(el); });
  },
  close:function(el, s){
    var p = BY[s.pid], own = s.img || s.imgB; if(p && p.status !== "active") p = null;
    if(!p) p = PL().filter(function(x){ return (x.gallery || []).length; })[0] || null;
    var g = (p && p.gallery) || [], A2 = s.imgA || (p && p.img), B2 = s.imgB || g[Math.min(2, g.length - 1)], M = s.img || g[0] || A2;
    if(!A2 || !B2 || (!p && !own)) return false;
    el.className = "sec";
    el.innerHTML = '<div class="wrapx closeg">'+pic(M, "(max-width:860px) 92vw, 600px", "pfull")+'<div class="closec"><h2 class="h2x">'+esc(tv(s.h))+'</h2><p class="subx">'+esc(tv(s.p))+'</p>'
      + '<div class="cmp">'+pic(A2, "(max-width:860px) 92vw, 600px", isPhoto(A2) ? "" : "cut")+pic(B2, "(max-width:860px) 92vw, 600px", "cb")+'<span class="bar"></span><input type="range" min="4" max="96" value="50" aria-label="'+esc(t("close_lab"))+'"></div>'
      + (p && tv(s.btn) ? '<button class="btn" data-qv="'+p.id+'">'+esc(tv(s.btn))+'</button>' : '')+'</div></div>';
    el.querySelector(".cmp input").addEventListener("input", function(e){ e.target.parentNode.style.setProperty("--x", e.target.value + "%"); });
  },
  look:function(el, s){
    var ls = (s.looks || []).filter(function(k){ return k.img; });
    if(!ls.length) ls = sorted(PL()).filter(function(p){ return p.img; }).slice(0, 2).map(function(p){ return {img:p.img, spots:[{pid:p.id, x:50, y:42}]}; });
    if(!ls.length) return false;
    el.className = "sec";
    el.innerHTML = '<div class="wrapx">'+secHead(s, "lookh")+'<div class="looks">'+ls.map(function(k){
      return '<div class="look"'+(hexOk(k.bg) ? ' style="background:'+k.bg+'"' : '')+'>'+pic(k.img, "(max-width:860px) 92vw, 600px") + (k.spots || []).map(function(d){ var p = BY[d.pid]; return p && p.status === "active" ? '<button class="spot" data-qv="'+p.id+'" style="left:'+clampN(d.x, 4, 96, 50)+'%;top:'+clampN(d.y, 4, 96, 50)+'%" aria-label="'+esc(nm(p))+'">'+ic("plus")+'<span>'+esc(nm(p))+'<b>'+money(price(p))+'</b></span></button>' : ''; }).join("") + '</div>'; }).join("") + '</div></div>';
  },
  fit:function(el, s){
    if(!AGES.length) return false;
    var top = fitMax(), lo = 40, sp = top + 10 - lo, marks = []; for(var n = Math.floor(top / 20) * 20; n >= 60; n -= 20) marks.push(n);
    el.className = "sec fitwrap"; el.dataset.lo = lo; el.dataset.sp = sp;
    el.innerHTML = '<div class="wrapx fitsec"><div class="fitcopy"><h2>'+esc(tv(s.h))+'</h2><p>'+esc(tv(s.p))+'</p>'+finderHTML("fit_" + s.id)+'</div>'
      + '<div class="ruler" aria-hidden="true"><ol>'+marks.map(function(n){ return '<li style="bottom:'+((n - lo) / sp * 100).toFixed(1)+'%">'+num(n)+'</li>'; }).join("")+'</ol><span class="kmark"><b></b></span>'+pic(s.img || "k-giraffe", "380px")+'</div></div>';
    later(paintFit);
  },
  cols:function(el, s){
    var it = (s.items || []).filter(function(x){ return tx(x.h) || tx(x.p); }); if(!it.length) return false;
    el.className = "sec info";
    el.innerHTML = '<div class="wrapx">'+secHead(s)+'<div class="i3">'+it.map(function(x){ return '<div><h3>'+esc(tv(x.h))+'</h3><p>'+esc(tv(x.p))+'</p></div>'; }).join("")+'</div></div>';
  },
  faq:function(el, s){
    var it = (s.items || []).filter(function(x){ return tx(x.h); }); if(!it.length) return false;
    el.className = "sec info"; el.style.paddingTop = "0";
    el.innerHTML = '<div class="wrapx faq" style="margin-top:0">'+(tv(s.h) ? '<h3>'+esc(tv(s.h))+'</h3>' : '')+it.map(function(x){ return '<details><summary>'+esc(tv(x.h))+'</summary><p>'+esc(tv(x.p))+'</p></details>'; }).join("")+'</div>';
  },
  row:function(el, s){
    var ps = pickSrc(s.src, 8); if(!ps.length) return false;
    el.className = "sec"; el.innerHTML = '<div class="wrapx" style="text-align:center"><div style="text-align:start">'+secHead(s)+'</div><div class="krow" style="text-align:start">'+ps.map(card).join("")+'</div>'+secBtn(s)+'</div>';
  },
  banner:function(el, s){
    if(!s.img && !s.imgM) return false; var big = s.img || s.imgM, up = /^\/m\//;
    el.className = "ksec"; el.innerHTML = '<a class="banr" href="'+catHref(s.link)+'" data-cat="'+esc(s.link || "all")+'"><picture>'+(s.imgM ? '<source media="(max-width:760px)" srcset="'+esc(up.test(s.imgM) ? s.imgM + "?w=960" : I(s.imgM))+'">' : '')+'<img src="'+esc(up.test(big) ? big + "?w=1600" : I(big))+'" alt="'+esc(tv(s.h) || BRAND())+'" loading="lazy" decoding="async"></picture>'
      + (tv(s.h) || tv(s.p) || tv(s.btn) ? '<span class="bcopy">'+(tv(s.h) ? '<h2>'+esc(tv(s.h))+'</h2>' : '')+(tv(s.p) ? '<p>'+esc(tv(s.p))+'</p>' : '')+(tv(s.btn) ? '<span class="ulink" style="align-self:flex-start">'+esc(tv(s.btn))+'</span>' : '')+'</span>' : '')+'</a>';
  },
  text:function(el, s){
    if(!tv(s.h) && !tv(s.p)) return false;
    el.className = "sec"; el.innerHTML = '<div class="wrapx txsec">'+(tv(s.h) ? '<h2 class="h2x">'+esc(tv(s.h))+'</h2>' : '')+tv(s.p).split(/\n+/).map(function(x){ return x.trim() ? '<p>'+esc(x)+'</p>' : ''; }).join("")+secBtn(s)+'</div>';
  },
  video:function(el, s){
    if(!s.vid || !parseVideo(s.vid)) return false;
    el.className = "sec"; el.innerHTML = '<div class="wrapx">'+secHead(s, "lookh")+'<div class="kvid">'+videoBlock(s.vid)+'</div></div>';
  }
};
// these five already stand in the page; only their texts and place change
var FIXED = {
  cats:{el:function(){ return $("#categories"); }, fill:function(el, s){ $("#cat-h").textContent = tv(s.h); return visCats().length ? undefined : false; }},
  grid:{el:function(){ return $("#new"); }, fill:function(el, s){ $("#new-h").textContent = tv(s.h); }},
  promos:{el:function(){ return document.querySelector(".promo-sec"); }, fill:function(){ return cfg.promos.some(function(p){ return p.on; }) ? undefined : false; }},
  trust:{el:function(){ return document.querySelector(".trust"); }, fill:function(el, s){ var it = (s.items || []).filter(function(x){ return tx(x.h); }), h = $("#trust"); h.style.setProperty("--n", Math.max(2, Math.min(5, it.length))); h.innerHTML = it.map(function(x){ return '<div class="tr"><span class="badge">'+ic(ICP[x.ic] ? x.ic : "check")+'</span><div><b>'+esc(tv(x.h))+'</b><span>'+esc(tv(x.p))+'</span></div></div>'; }).join(""); return it.length ? undefined : false; }},
  news:{el:function(){ return document.querySelector(".news"); }, fill:function(el, s){ $("#news-h").textContent = tv(s.h); el.querySelector('[data-t="news_p"]').textContent = tv(s.p); }}
};
var laterQ = [];
function later(f){ laterQ.push(f); }
function renderHome(){
  var host = $("#secs"), keep = [], used = {}, at = 0;
  if(!host) return;
  HOME().sections.forEach(function(s){
    var fx = FIXED[s.type], el, ok;
    if(fx){ if(used[s.type]) return; used[s.type] = 1; el = fx.el(); }
    else { if(!SEC[s.type]) return; el = document.getElementById("sec-" + s.id); if(!el){ el = document.createElement("section"); el.id = "sec-" + s.id; } el.removeAttribute("style"); }
    keep.push(el); el.dataset.sec = s.id;
    ok = s.on !== false && (fx ? fx.fill(el, s) : SEC[s.type](el, s)) !== false;
    if(!ok && !fx) el.innerHTML = "";
    el.hidden = !ok; el.style.display = ok ? "" : "none";
    el.classList.add("ksec"); if(hexOk(s.bg)) el.style.setProperty("--sbg", s.bg); else el.style.removeProperty("--sbg");
    if(host.children[at] !== el) host.insertBefore(el, host.children[at] || null);
    at++;
  });
  [].slice.call(host.children).forEach(function(el){ if(keep.indexOf(el) < 0){ if(/^sec-/.test(el.id)) el.remove(); else el.style.display = "none"; } });
  host.classList.add("on");
  var q = laterQ; laterQ = []; q.forEach(function(f){ f(); });
  watchSecs();
}

// ---- the clothesline: scrolls sideways while the page scrolls down (swipe on phones) ----
var lineMQ = window.matchMedia("(min-width:900px) and (min-height:640px)");
function sizeLine(sec){
  var tr = sec.querySelector(".ltrack"), vp = sec.querySelector(".lview"); if(!tr || !sec.offsetParent && sec.style.display === "none") return;
  sec.style.height = ""; sec.classList.remove("pin"); tr.style.transform = "";
  var pin = lineMQ.matches && !reduce && tr.scrollWidth - vp.clientWidth > 80; sec.classList.toggle("pin", pin);
  sec.querySelector(".lprog").style.display = tr.scrollWidth - vp.clientWidth > 8 ? "" : "none";
  sec.querySelector(".lprog span").textContent = t(pin ? "line_keep" : "line_keep_m");
  var W = tr.scrollWidth, svg = tr.querySelector(".rope"), d = "M14 12", px = 14;
  svg.setAttribute("width", W); svg.setAttribute("viewBox", "0 0 " + W + " 40");
  tr.querySelectorAll("li").forEach(function(li){ var x = li.offsetLeft + li.offsetWidth / 2, m = (px + x) / 2; d += " Q" + (px + (m - px) * .5) + " 9 " + m + " 12 T" + (x - 26) + " 15 Q" + x + " 23 " + (x + 26) + " 15"; px = x + 26; });
  svg.querySelector("path").setAttribute("d", d + " L" + W + " 12");
  if(pin) sec.style.height = (window.innerHeight + Math.max(0, W - vp.clientWidth)) + "px";
  moveLine(sec);
}
function moveLine(sec){
  var tr = sec.querySelector(".ltrack"), vp = sec.querySelector(".lview"); if(!tr) return;
  var max = Math.max(1, tr.scrollWidth - vp.clientWidth), k;
  if(sec.classList.contains("pin")){ k = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / max)); tr.style.transform = "translate3d(" + (-k * max) + "px,0,0)"; }
  else k = vp.scrollLeft / max;
  sec.querySelector(".lprog b").style.transform = "scaleX(" + Math.max(.06, k) + ")";
}
window.addEventListener("scroll", function(){ $$(".line").forEach(moveLine); }, {passive:true});

// ---- the rail ----
function railTo(sec, i, now){ var r = sec.querySelector(".rtrk"), c = r && r.children[i]; if(c) r.scrollTo({left:c.offsetLeft + c.offsetWidth / 2 - r.clientWidth / 2, behavior:now || reduce ? "auto" : "smooth"}); }
function paintRail(sec){
  var r = sec.querySelector(".rtrk"); if(!r) return; var mid = r.scrollLeft + r.clientWidth / 2, best = 0, bd = 1e9;
  [].forEach.call(r.children, function(c, i){ var d = c.offsetLeft + c.offsetWidth / 2 - mid; if(Math.abs(d) < bd){ bd = Math.abs(d); best = i; } c.style.setProperty("--k", Math.max(-1, Math.min(1, d / (r.clientWidth / 2))).toFixed(3)); });
  sec.querySelectorAll(".rdots button").forEach(function(b, i){ b.setAttribute("aria-current", String(i === best)); });
}
var kW = window.innerWidth;
window.addEventListener("resize", function(){ clearTimeout(sizeLine.t); sizeLine.t = setTimeout(function(){ if(window.innerWidth !== kW || lineMQ.matches){ kW = window.innerWidth; $$(".line").forEach(sizeLine); $$(".railsec").forEach(paintRail); fitMark(); $$("img.kp").forEach(fitPhoto); } }, 160); });

// ---- size finder (home page + size guide page) ----
var kidH = 0;
function fitMax(){ return Math.max.apply(null, AGES.map(function(a){ return +a.h || 0; }).concat([100])); }
function ageForH(h){ for(var i = 0; i < AGES.length; i++) if(h <= AGES[i].h) return AGES[i]; return AGES[AGES.length - 1] || {bn:"", en:"", id:""}; }
function finderHTML(id){
  var top = fitMax(); if(!kidH) kidH = Math.min(top, Math.round((55 + top) / 2));
  return '<div class="fit" data-fit-box><label for="'+id+'"><span>'+esc(t("fit_lab"))+'</span><b class="fh"></b></label><input id="'+id+'" class="frange" type="range" min="55" max="'+top+'" step="1" value="'+kidH+'">'
    + '<div class="fres"><span>'+esc(t("fit_res"))+'</span><strong class="kfs"></strong></div><button class="btn b-em fgo" data-fitgo>'+esc(t("fit_go"))+' '+ic("arrow")+'</button><p class="fnote">'+esc(t("fit_note"))+'</p></div>';
}
function paintFit(){
  var a = ageForH(kidH), top = fitMax();
  $$("[data-fit-box]").forEach(function(x){ x.querySelector(".fh").textContent = num(kidH) + " " + t("cm"); x.querySelector(".kfs").textContent = a[L]; var r = x.querySelector("input"); if(+r.value !== kidH) r.value = kidH; r.style.setProperty("--p", ((kidH - 55) / (top - 55) * 100) + "%"); r.setAttribute("aria-valuetext", num(kidH) + " " + t("cm") + ", " + a[L]); });
  $$(".fitwrap").forEach(function(w){ var m = w.querySelector(".ruler"); if(!m) return; m.style.setProperty("--k", ((kidH - w.dataset.lo) / w.dataset.sp * 100) + "%"); m.querySelector(".kmark b").textContent = num(kidH); });
}
function sizeTable(){ var c = AGES.some(function(a){ return +a.c; }); return '<table class="ktab"><thead><tr><th>'+esc(t("th_age"))+'</th><th>'+esc(t("th_h"))+'</th>'+(c ? '<th>'+esc(t("th_c"))+'</th>' : '')+'</tr></thead><tbody>' + AGES.map(function(a){ return '<tr><td>'+esc(a[L])+'</td><td>'+esc(fill(t("upto"), num(a.h)))+'</td>'+(c ? '<td>'+(+a.c ? num(+a.c) + " " + esc(t("cm")) : "—")+'</td>' : '')+'</tr>'; }).join("") + '</tbody></table>'; }
document.addEventListener("input", function(e){ if(e.target.classList && e.target.classList.contains("frange")){ kidH = +e.target.value; paintFit(); } });
document.addEventListener("click", function(e){
  if(e.target.closest("#admin")) return;
  var a = e.target.closest("[data-age]"); if(a){ setAge(a.dataset.age === ageSel ? "" : a.dataset.age, !!a.dataset.age); return; }
  if(e.target.closest("[data-fitgo]")){ closeAll(); setAge(ageForH(kidH).id, true); return; }
  if(e.target.closest("[data-sizeguide]")){ closeAll(true); openPage("size"); }
}, true);

// ---------- pages in the footer (the shop can add its own) ----------
var _pageTitle0 = pageTitle;
pageTitle = function(k){ var p = pagesCfg()[k]; return (p && p.title && tx(p.title)) || (DEF_PAGES[k] ? _pageTitle0(k) : k); };
var _openPage1 = openPage;
openPage = function(k){ _openPage1(k); if(k === "size" && AGES.length){ $("#pgB .pgtxt").insertAdjacentHTML("beforeend", finderHTML("fitR2") + sizeTable()); paintFit(); } };
var _wirePages0 = wirePages;
wirePages = function(){
  $$(".fpg").forEach(function(x){ x.remove(); });
  _wirePages0();
  var pgs = pagesCfg(), uls = $$(".ftr .fcols ul"), info = uls.filter(function(u){ return u.querySelector('[data-t="l_about"]'); })[0];
  $$('.ftr a[data-page]').forEach(function(a){ var p = pgs[a.dataset.page]; if(p && p.title && tx(p.title)) a.textContent = tx(p.title); });
  if(info) Object.keys(pgs).forEach(function(k){ if(DEF_PAGES[k] || pgs[k].on === false) return; info.insertAdjacentHTML("beforeend", '<li class="fpg"><a href="#'+esc(k)+'" data-page="'+esc(k)+'">'+esc(pageTitle(k))+'</a></li>'); });
};

// ---------- search ----------
qTerms = function(q){ var out = [q]; String(HOME().search.syn || "").toLowerCase().split("\n").forEach(function(l){ var g = l.split(",").map(function(x){ return x.trim(); }).filter(Boolean); if(g.some(function(w){ return q.indexOf(w) > -1 || (q.length > 2 && w.indexOf(q) === 0); })) out = out.concat(g); }); return out; };
var linesOf = function(o){ return tx(o).split("\n").map(function(x){ return x.trim(); }).filter(Boolean); };
renderChips = function(){
  var w = linesOf(HOME().search.chips); if(!w.length) w = visCats().map(function(c){ return c[L]; }).slice(0, 8);
  $("#chips").innerHTML = '<span>'+esc(t("popular"))+'</span>' + w.map(function(x){ return '<button data-chip="'+esc(x)+'">'+esc(x)+'</button>'; }).join("");
};

// ---------- product popup: sizes say age and height; every product has its own address ----------
var _pmInfo1 = renderPMInfo;
renderPMInfo = function(anim){
  _pmInfo1(anim);
  $$("#pmInfo .size").forEach(function(b){ var a = AGE[b.dataset.size]; if(a) b.innerHTML = '<b>'+esc(a[L])+'</b>'+(+a.h ? '<small>'+esc(fill(t("upto"), num(a.h)))+'</small>' : ''); });
  var z = $("#pmInfo .sizes"), p = BY[pm.id]; if(z && AGES.length && p && p.sizes.some(function(s){ return AGE[s]; })) z.insertAdjacentHTML("beforebegin", '<button type="button" class="fitlink" data-sizeguide>'+ic("ruler")+esc(t("fit_open"))+'</button>');
};
var pmPushed = false, goingBack = false, _openPM1 = openPM, _closeAll1 = closeAll;
openPM = function(id, quiet){
  if(!BY[id]) return;
  _openPM1(id);
  $("#mstage").classList.toggle("photo", isPhoto(BY[id].img));
  track("view", id);
  if(adminMode || PREVIEW || quiet === true) return;
  try{ if(location.pathname !== pHref(BY[id])){ history.pushState({pm:id}, "", pHref(BY[id])); pmPushed = true; } }catch(x){}
  document.title = nm(BY[id]) + " · " + money(price(BY[id])) + " — " + BRAND();
};
closeAll = function(silent){
  var was = $("#pm").classList.contains("on");
  _closeAll1(silent);
  if(!was || adminMode || PREVIEW || goingBack || location.pathname.indexOf("/p/") !== 0) return;
  document.title = brandTitle();
  if(pmPushed){ pmPushed = false; goingBack = true; history.back(); setTimeout(function(){ goingBack = false; }, 400); }
  else try{ history.replaceState(null, "", "/"); }catch(x){}
};
window.addEventListener("popstate", function(){
  if(adminMode) return;
  if(goingBack){ goingBack = false; return; }
  var m = /^\/p\/([^/]+)$/.exec(location.pathname), id = m && decodeURIComponent(m[1]);
  if(id && BY[id]){ openPM(id, true); return; }
  if($("#pm").classList.contains("on")){ pmPushed = false; _closeAll1(true); document.title = brandTitle(); }
});
// real links open in a new tab when asked to; a plain click opens the popup or the category here
document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest("a[data-qv],a[data-cat]"); if(!a || a.closest("#admin")) return; if(e.metaKey || e.ctrlKey || e.shiftKey || e.button){ e.stopImmediatePropagation(); return; } e.preventDefault(); }, true);
document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest("a[data-cat]"); if(a && !a.closest("#admin") && a.getAttribute("href") !== "#new") toGrid(); });

// ---------- colours, header, footer ----------
var THEME_VARS = {ink:"--kink", acc:"--kacc", air:"--kair", sand:"--ksand", cream:"--kcream", photo:"--kph", brass:"--kbrass", bar:"--kbar"};
function kidsStatic(){
  var H = HOME(), r = document.documentElement.style, S = DB.settings.store || {};
  Object.keys(THEME_VARS).forEach(function(k){ if(hexOk((H.theme || {})[k])) r.setProperty(THEME_VARS[k], H.theme[k]); });
  document.body.classList.toggle("head-solid", H.head === "solid");
  // a light logo over the dark slider: the shop's own light logo when there is one, otherwise the normal logo drawn in white
  var im = document.querySelector(".mast .logo img"), solid = H.head === "solid" || document.querySelector(".mast").classList.contains("solid"), light = SITE().brand.logoLight;
  if(im){ im.classList.toggle("keep", !!light); var want = light && !solid ? I(light) : logoSrc("dark"); if(im.getAttribute("src") !== want) im.src = want; }
  $("#fAbout").textContent = tv(S.about || {}) || t("about").replace("{b}", BRAND());
  $("#fCopy").textContent = "© " + digits(new Date().getFullYear()) + " " + BRAND() + ". " + t("rights");
  $("#fCats").innerHTML = visCats().slice(0, 8).map(function(c){ return '<li><a href="'+catHref(c.id)+'" data-cat="'+c.id+'">'+esc(c[L])+'</a></li>'; }).join("");
  $("#trkc").innerHTML = '<i class="ti">'+ic("box")+'</i><b>'+esc(t("trk_h2"))+'</b><p>'+esc(t("trk_p2"))+'</p><a class="btn" href="#track">'+esc(t("track"))+' '+ic("arrow")+'</a>';
  var ref = $("#trkRef"); if(ref) ref.placeholder = "AB-1C2D3E";
  $("#wordmark").hidden = H.wordmark === false; fitMark();
}
function fitMark(){ var m = $("#wordmark"); if(!m || m.hidden) return; m.textContent = BRAND(); m.style.fontSize = "100px"; m.style.display = "inline-block"; var w = m.getBoundingClientRect().width; m.style.display = ""; if(w) m.style.fontSize = Math.min(260, 98 * m.parentNode.clientWidth / w) + "px"; }
(function(){ var m = document.querySelector(".mast"), was = null, f = function(){ var s = window.scrollY > 60; if(s === was) return; was = s; m.classList.toggle("solid", s); if(!adminMode && SITE().brand.logoLight) kidsStatic(); }; f(); window.addEventListener("scroll", f, {passive:true}); })();
if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(adminMode) return; $$(".line").forEach(sizeLine); fitMark(); fitNav(); });

var _renderAll2 = renderAll;
renderAll = function(k){
  P = DB.products; CATS = DB.categories; cfg = DB.cfg; reindex(); syncAges(); liveText();
  if(ageSel && !AGE[ageSel]) ageSel = "";
  if(adminMode){ $$(".brandLogo").forEach(function(im){ im.src = logoSrc(im.dataset.logo); im.alt = BRAND(); }); return; }
  _renderAll2(k); kidsStatic(); renderHome(); heroShape();
};

// ---------- fresh data: a cached page checks quietly for newer prices, stock and texts ----------
var bootSig = function(b){ return JSON.stringify([b.products, b.categories, b.cfg, b.settings]); };
refreshBoot = function(quiet){
  return api("GET", "/api/boot").then(function(b){
    var same = bootSig(b) === bootSig(BOOT); Object.assign(BOOT, {products:b.products, categories:b.categories, cfg:b.cfg, settings:b.settings, views:b.views, at:b.at || Date.now()});
    if(adminMode || (quiet && same)) return;
    initDB(); cart = cart.filter(function(l){ return BY[l.id]; }); renderAll(true);
  }).catch(function(){});
};

// =====================================================================
// VISITOR STATISTICS (Admin → Visitors): a random number per browser, no names, no phone numbers.
// =====================================================================
var TKS = null, TKQ = [], TKT = 0, TKON = false, TKact = 0, TKlast = Date.now();
function rid(){ var a = new Uint8Array(12); (window.crypto || {getRandomValues:function(x){ for(var i = 0; i < x.length; i++) x[i] = Math.random() * 256; }}).getRandomValues(a); return Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join(""); }
function visitId(){ return TKON && TKS ? TKS.s : ""; }
function trackInit(){
  if(adminMode || PREVIEW || SITE().track.on === false || navigator.globalPrivacyControl === true || window.top !== window) return;
  var nw = false, v = lsGet("vt_v", ""), now = Date.now();
  if(!/^[a-z0-9]{24}$/.test(v)){ v = rid(); nw = true; lsSet("vt_v", v); }
  try{ TKS = JSON.parse(lsGet("vt_s", "null")); }catch(x){}
  var ext = false; try{ ext = !!document.referrer && new URL(document.referrer).host !== location.host; }catch(x){}
  // a new visit: half an hour of silence, or arriving again from another app or advert
  if(!TKS || now - TKS.t > 18e5 || (ext && /[?&](utm_|fbclid|gclid|ttclid)/.test(location.search))) TKS = {s:rid(), t:now, d:0, first:{ref:String(document.referrer || "").slice(0, 600), q:location.search.slice(0, 1500), path:location.pathname.slice(0, 200), lang:L, nw:nw}};
  TKS.v = v; TKON = true; TKact = TKS.d || 0; saveTK();
  track("page", "", location.pathname);
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ clockTK(); flushTK(); } else TKlast = Date.now(); });
  window.addEventListener("pagehide", function(){ clockTK(); flushTK(); });
}
function saveTK(){ var c = {s:TKS.s, t:Date.now(), d:TKact}; if(TKS.first) c.first = TKS.first; lsSet("vt_s", JSON.stringify(c)); }
function clockTK(){ var n = Date.now(); if(n - TKlast < 12e4) TKact += (n - TKlast) / 1000; TKlast = n; }
function track(e, p, x){
  if(!TKON) return;
  clockTK(); var last = TKQ[TKQ.length - 1]; if(last && last.e === e && last.p === (p || "") && last.x === (x || "")) return;
  TKQ.push({e:e, p:/^[A-Za-z0-9_-]{0,40}$/.test(p || "") ? p || "" : "", x:String(x || "").slice(0, 80), at:Date.now()});
  // sent in small groups; a busy visitor never holds back the first one, and the order button sends at once
  if(TKQ.length > 25 || e === "place") flushTK(); else if(!TKT) TKT = setTimeout(flushTK, e === "page" ? 900 : 3500);
}
function flushTK(){
  clearTimeout(TKT); TKT = 0;
  if(!TKON || !TKQ.length) return;
  var now = Date.now(), b = {v:TKS.v, s:TKS.s, dur:Math.min(21600, Math.round(TKact)), ev:TKQ.splice(0, 60).map(function(x){ return {e:x.e, p:x.p, x:x.x, a:Math.min(36e5, now - x.at)}; })};
  if(TKS.first){ b.first = TKS.first; delete TKS.first; }
  saveTK(); var s = JSON.stringify(b);
  try{ if(navigator.sendBeacon && navigator.sendBeacon("/api/t", new Blob([s], {type:"application/json"}))) return; }catch(x){}
  try{ fetch("/api/t", {method:"POST", body:s, headers:{"content-type":"application/json"}, keepalive:true, credentials:"same-origin"}).catch(function(){}); }catch(x){}
}
var secIO = null, secSeen = {};
function watchSecs(){
  if(!TKON || !("IntersectionObserver" in window)) return;
  if(!secIO) secIO = new IntersectionObserver(function(es){ es.forEach(function(e){ var id = e.target.dataset.sec; if(e.isIntersecting && !secSeen[id]){ secSeen[id] = 1; track("sec", "", id); } }); }, {rootMargin:"-35% 0px -35% 0px"});
  $$("#secs > [data-sec]").forEach(function(el){ if(!el.hidden) secIO.observe(el); });
}
(function(){
  var _add = add; add = function(id){ var r = _add.apply(this, arguments); if(r) track("add", id, r.size); return r; };
  var _bag = openCart; openCart = function(){ _bag.apply(this, arguments); track("bag"); };
  ["#openCart","#miniCart","#tbCart"].forEach(function(s){ $(s).addEventListener("click", function(){ track("bag"); }); });
  var _co = openCheckout; openCheckout = function(){ _co.apply(this, arguments); if(bagView === "checkout") track("checkout"); };
  var _val = validateCo; validateCo = function(){ var r = _val.apply(this, arguments); if(!r) track("error", "", Object.keys(coErr).join(",")); return r; };
  var _place = placeOrder; placeOrder = function(){ if(PREVIEW){ toast(L === "bn" ? "প্রিভিউ থেকে অর্ডার হয় না" : "No orders from the preview", ""); return; } track("place"); return _place.apply(this, arguments); };
  var _trk = openTrack; openTrack = function(){ _trk.apply(this, arguments); track("track"); };
  var _tab = setTab; setTab = function(id){ _tab.apply(this, arguments); track("cat", "", id); };
  var _vid = openVideo; openVideo = function(){ _vid.apply(this, arguments); track("video", pm.id); };
  document.addEventListener("change", function(e){ var f = e.target.dataset && e.target.dataset.f; if(f && String(e.target.value).trim() && e.target.closest("#bagBody")) track("field", "", f); });
  var st; $("#q").addEventListener("input", function(){ clearTimeout(st); st = setTimeout(function(){ var q = $("#q").value.trim(); if(q.length > 1) track("search", document.querySelector("#sres [data-qv]") ? "" : "none", q); }, 1400); });
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("a,button"); if(!b || !TKON || b.closest("#admin")) return;
    var h = b.getAttribute("href") || "";
    if(/wa\.me/.test(h)) track("wa", b.closest("#pm") ? pm.id : ""); else if(/^tel:/.test(h) || b.id === "pmCall") track("call", b.closest("#pm") ? pm.id : "");
    else if(b.dataset.gi) track("photo", pm.id, b.dataset.gi); else if(b.dataset.size) track("size", pm.id, b.dataset.size);
    else if(b.dataset.rm !== undefined) track("remove"); else if(b.dataset.wish) track("wish", b.dataset.wish); else if(b.dataset.lang) track("lang", "", b.dataset.lang);
    else if(b.dataset.age) track("cat", "", "age:" + b.dataset.age); else if(b.hasAttribute("data-fitgo") || b.hasAttribute("data-sizeguide")) track("fit"); else if(/^https?:/.test(h)) track("link", "", h.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]);
  }, true);
})();

// =====================================================================
// START
// =====================================================================
function prodBoot(){
  paintIcons();
  var title0 = document.title, route = ROUTE.kind;
  if(route === "category" && CAT[ROUTE.id]) tab = ROUTE.id;
  if(!adminMode) trackInit();
  if(!adminMode) renderAll();
  if(route === "product" || route === "category") document.title = title0;
  if(!PREVIEW) fbInit();
  if(route === "product" && BY[ROUTE.id] && BY[ROUTE.id].status === "active") openPM(ROUTE.id, true);
  if(route === "category" && CAT[ROUTE.id]) setTimeout(function(){ var g = $("#new"); if(g && window.scrollY < 50) g.scrollIntoView(); }, 60);
  /*#admin*/ if(adminMode){ adminBoot(); return; } /*#end*/
  if(PREVIEW){ previewBoot(); return; }
  // the page may come from the nearest cache; ask once for the latest when it is older than two minutes
  if(!BOOT.at || Date.now() - BOOT.at > 12e4) (window.requestIdleCallback || function(f){ setTimeout(f, 800); })(function(){ refreshBoot(true); });
  document.addEventListener("visibilitychange", function(){ if(!document.hidden && Date.now() - (BOOT.at || 0) > 9e5 && !$("#scrim").classList.contains("on")) refreshBoot(true); });
}
/** Inside Admin → Homepage: shows changes while they are typed, and tells the editor which section was tapped. */
function previewBoot(){
  document.body.classList.add("kprev");
  var say = function(m){ window.parent.postMessage(m, location.origin); };
  window.addEventListener("message", function(e){
    var m = e.data || {}; if(e.origin !== location.origin || e.source !== window.parent || m.k !== "cfg") return;
    DB.cfg = m.cfg; if(m.categories) DB.categories = m.categories; if(m.site) DB.settings.site = m.site; if(m.lang === "bn" || m.lang === "en") L = m.lang;
    var y = window.scrollY; renderAll(true); if(m.slide !== undefined && m.slide >= 0){ var ls = cfg.slides.filter(function(s){ return s.on; }), i = ls.indexOf(cfg.slides[m.slide]); if(i > -1){ go(i); stop(); } }
    window.scrollTo(0, y); if(m.at) previewAt(m.at);
  });
  document.addEventListener("click", function(e){ var s = e.target.closest("[data-sec],.hero"); if(!s) return; if(e.target.closest("[data-qv],[data-cat],a")){ e.preventDefault(); e.stopImmediatePropagation(); } say({k:"pick", sec:s.dataset.sec || "slider"}); }, true);
  say({k:"ready"});
}
function previewAt(id){
  $$(".kpick").forEach(function(x){ x.classList.remove("kpick"); });
  var el = id === "slider" ? $("#slider") : id === "foot" ? document.querySelector(".ftr") : document.querySelector('[data-sec="'+id+'"]');
  if(el && !el.hidden){ el.classList.add("kpick"); window.scrollTo(0, id === "slider" ? 0 : el.getBoundingClientRect().top + window.scrollY - 60); }
}
