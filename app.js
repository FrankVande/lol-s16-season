(function(){
  "use strict";
  var D = window.S16_DATA;
  var state = { event: "all", region: "ALL", query: "" };

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s||"").replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }

  /* champions */
  $("champCards").innerHTML = D.champions.map(function(c){
    return '<article class="champ"><p class="ev">'+esc(c.event)+'</p>'+
      '<p class="win">'+esc(c.winner)+' <span class="score">'+esc(c.score)+'</span></p>'+
      '<p>亚军：'+esc(c.runnerUp)+' · 决赛 MVP：'+esc(c.mvp)+'</p>'+
      '<p>'+esc(c.date)+' · '+esc(c.place)+'</p></article>';
  }).join("");
  $("cutoffLine").textContent = "数据截止："+D.cutoff+"（MSI 与 Worlds 2026 均已完赛）";

  /* timeline */
  $("timeline").innerHTML = D.timeline.map(function(t){
    return '<li><span class="date">'+esc(t.date)+'</span><h3>'+esc(t.title)+'</h3><p>'+esc(t.body)+'</p></li>';
  }).join("");

  /* region filters */
  var regions = [];
  D.teams.forEach(function(t){ if(regions.indexOf(t.region)<0) regions.push(t.region); });
  regions.sort();
  var regionCn = {};
  D.teams.forEach(function(t){ regionCn[t.region]=t.regionCn; });
  $("regionFilters").innerHTML =
    '<button type="button" class="fbtn active" data-region="ALL">全部赛区</button>' +
    regions.map(function(r){ return '<button type="button" class="fbtn" data-region="'+esc(r)+'">'+esc(r)+' · '+esc(regionCn[r]||"")+'</button>'; }).join("");

  function placeRank(p){
    if(!p || p==="—" || /未晋级/.test(p)) return 99;
    var m = String(p).match(/(\d+)/);
    return m ? parseInt(m[1],10) : 99;
  }
  function visibleTeams(){
    return D.teams.filter(function(t){
      if(state.region!=="ALL" && t.region!==state.region) return false;
      if(state.event==="worlds" && t.worldsPlace==="—") return false;
      if(state.event==="msi" && t.msiPlace==="—") return false;
      if(state.query){
        var hay = (t.name+" "+t.cn+" "+t.abbr+" "+t.roster.join(" ")).toLowerCase();
        if(hay.indexOf(state.query.toLowerCase())<0) return false;
      }
      return true;
    }).sort(function(a,b){
      var ka = state.event==="msi" ? placeRank(a.msiPlace) : placeRank(a.worldsPlace);
      var kb = state.event==="msi" ? placeRank(b.msiPlace) : placeRank(b.worldsPlace);
      return ka-kb;
    });
  }

  function cardHTML(t){
    var tags = '<span class="tag">'+esc(t.region)+' · '+esc(t.regionCn)+'</span>';
    tags += '<span class="tag">'+esc(t.worldsEnter==="—" ? "未参加 Worlds" : "Worlds："+esc(t.worldsEnter))+'</span>';
    if(t.msiPlace!=="—") tags += '<span class="tag">MSI：'+esc(t.msiPlace)+'</span>';
    return '<button type="button" class="card" data-id="'+esc(t.id)+'">'+
      '<span class="badge" style="--c:'+esc(t.color)+'">'+esc(t.abbr)+'</span>'+
      '<h3>'+esc(t.name)+'</h3><p class="cn">'+esc(t.cn)+'</p>'+
      '<p class="place">Worlds 2026：<b>'+esc(t.worldsPlace)+'</b></p>'+
      '<p class="place">MSI 2026：<b>'+esc(t.msiPlace)+'</b></p>'+
      '<p class="sum">'+esc(t.summary)+'</p>'+
      '<span class="tagrow">'+tags+'</span></button>';
  }

  function render(){
    var list = visibleTeams();
    $("teamGrid").innerHTML = list.map(cardHTML).join("");
    $("teamCount").textContent = "（当前 "+list.length+" / "+D.teams.length+" 支）";
    $("emptyMsg").hidden = list.length>0;
    $("eventHint").textContent =
      state.event==="worlds" ? "仅显示参加 Worlds 2026 的 19 支队伍，按名次排序。" :
      state.event==="msi" ? "仅显示参加 MSI 2026 的 11 支队伍，按名次排序。" :
      "Worlds 19 队 + 仅参加 MSI 的 DCG，共 20 支队伍。点击卡片查看完整历程。";
    Array.prototype.forEach.call(document.querySelectorAll("#teamGrid .card"),function(el){
      el.addEventListener("click",function(){ openTeam(el.getAttribute("data-id")); });
    });
  }

  /* modal */
  function openTeam(id){
    var t = null;
    D.teams.forEach(function(x){ if(x.id===id) t=x; });
    if(!t) return;
    var rows = [
      ["所属赛区", t.region+" · "+t.regionCn],
      ["Worlds 种子", t.worldsSeed],
      ["进入阶段", t.worldsEnter],
      ["Worlds 名次", t.worldsPlace],
      ["瑞士轮 / 入围赛", t.swiss],
      ["淘汰赛路径", t.knockout],
      ["MSI 种子", t.msiSeed],
      ["MSI 名次", t.msiPlace],
      ["MSI 历程", t.msiPath]
    ];
    $("modalBody").innerHTML =
      '<span class="badge" style="--c:'+esc(t.color)+'">'+esc(t.abbr)+'</span>'+
      '<h3 id="modalTitle">'+esc(t.name)+'</h3><p class="sub">'+esc(t.cn)+' · '+esc(t.region)+'（'+esc(t.regionCn)+'）</p>'+
      '<p class="journey">'+esc(t.summary)+'</p>'+
      '<dl>'+rows.map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>';}).join("")+'</dl>'+
      '<h4>阵容（国际赛注册名单）</h4><ul class="roster">'+
        t.roster.map(function(p){return '<li>'+esc(p)+'</li>';}).join("")+'</ul>'+
      (t.subNote ? '<p class="hint">'+esc(t.subNote)+'</p>' : '');
    $("modalBackdrop").hidden = false;
    $("modalClose").focus();
  }
  function closeModal(){ $("modalBackdrop").hidden = true; }
  $("modalClose").addEventListener("click", closeModal);
  $("modalBackdrop").addEventListener("click", function(e){ if(e.target===$("modalBackdrop")) closeModal(); });
  document.addEventListener("keydown", function(e){ if(e.key==="Escape") closeModal(); });

  /* events */
  Array.prototype.forEach.call(document.querySelectorAll(".tab"),function(b){
    b.addEventListener("click",function(){
      Array.prototype.forEach.call(document.querySelectorAll(".tab"),function(x){x.classList.remove("active");});
      b.classList.add("active");
      state.event = b.getAttribute("data-event");
      render();
    });
  });
  $("regionFilters").addEventListener("click",function(e){
    var b = e.target.closest ? e.target.closest(".fbtn") : null;
    if(!b) return;
    Array.prototype.forEach.call(document.querySelectorAll(".fbtn"),function(x){x.classList.remove("active");});
    b.classList.add("active");
    state.region = b.getAttribute("data-region");
    render();
  });
  $("searchBox").addEventListener("input",function(e){ state.query = e.target.value.trim(); render(); });

  /* standings tables */
  function tableHTML(teams, placeOf, extraOf){
    var head = '<tr><th>名次</th><th>队伍</th><th>赛区</th><th>备注</th></tr>';
    var rows = teams.map(function(t){
      return '<tr><td>'+esc(placeOf(t))+'</td><td><span class="badge" style="--c:'+esc(t.color)+';min-width:52px;height:30px;font-size:12px">'+esc(t.abbr)+'</span> '+esc(t.name)+'</td><td>'+esc(t.region)+'</td><td>'+esc(extraOf(t))+'</td></tr>';
    }).join("");
    return head+rows;
  }
  var worldsSorted = D.teams.filter(function(t){return t.worldsPlace!=="未晋级";})
    .sort(function(a,b){return placeRank(a.worldsPlace)-placeRank(b.worldsPlace);});
  $("worldsTable").innerHTML = tableHTML(worldsSorted, function(t){return t.worldsPlace;}, function(t){return t.swiss;});
  var msiSorted = D.teams.filter(function(t){return t.msiPlace!=="—";})
    .sort(function(a,b){return placeRank(a.msiPlace)-placeRank(b.msiPlace);});
  $("msiTable").innerHTML = tableHTML(msiSorted, function(t){return t.msiPlace;}, function(t){return t.msiSeed;});

  /* sources */
  $("sourceList").innerHTML = D.sources.map(function(s){
    return '<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.name)+'</a></li>';
  }).join("");

  render();
})();
