(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* появление */
  var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} });
  },{threshold:.12,rootMargin:"0px 0px -40px 0px"}):null;
  if(io){ $$(".rv").forEach(function(e){io.observe(e)}); } else { $$(".rv").forEach(function(e){e.classList.add("in")}); }

  /* меню */
  var bg=$(".bg"), mnav=$(".mnav");
  if(bg&&mnav){ bg.addEventListener("click",function(){ mnav.classList.toggle("on"); document.body.classList.toggle("lock"); }); }

  /* анкета из 5 вопросов */
  var quiz=$("#quiz");
  if(quiz){
    var WA=quiz.getAttribute("data-wa");
    var steps=[
      {id:"people",q:"Сколько человек планируется к проживанию в доме?",opts:["1–2","3–4","5–6","Больше 6"]},
      {id:"mode",q:"Проживание постоянное или сезонное?",opts:["Постоянно","Сезонно","Пока не решили"]},
      {id:"outlet",q:"Есть ли выход канализационной трубы из дома?",opts:["Да, есть","Нет","Не знаю"]},
      {id:"depth",q:"На какой глубине выходит труба из дома?",opts:["До 0,8 м","0,8–1,5 м","Глубже 1,5 м","Не знаю"],cond:function(a){return a.outlet==="Да, есть"}},
      {id:"place",q:"Где находится ваш объект?",opts:["Минск","Минская область","Другой регион"],input:true}
    ];
    var ans={}, i=0;
    var elQ=$("#quizQ"), elO=$("#quizOpts"), elBar=$("#quizBar"), elSum=$("#quizList"), elGo=$("#quizGo"), elBack=$("#quizBack"), elField=$("#quizField");
    function active(){
      return steps.filter(function(s){ return !s.cond || s.cond(ans); });
    }
    function render(){
      var list=active();
      if(i>list.length-1) i=list.length-1;
      var s=list[i];
      elBar.innerHTML=list.map(function(_,k){return '<i class="'+(k<=i?'on':'')+'"></i>'}).join("");
      elQ.textContent=s.q;
      elO.innerHTML=s.opts.map(function(o){
        return '<button type="button" data-v="'+o+'"'+(ans[s.id]===o?' class="sel"':'')+'>'+o+'</button>';
      }).join("");
      elField.style.display=s.input?"flex":"none";
      if(s.input){ elField.querySelector("input").placeholder="Населённый пункт, если не Минск"; }
      elBack.style.visibility=i===0?"hidden":"visible";
      elGo.disabled=!ans.place;
      summary();
    }
    function summary(){
      var out=active().filter(function(s){return ans[s.id]}).map(function(s){
        return "<li><b>"+s.q+"</b> "+ans[s.id]+"</li>";
      });
      elSum.innerHTML=out.length?out.join(""):'<li>Ответьте на вопросы — здесь появится ваша заявка.</li>';
    }
    function text(){
      var lines=["Заявка с сайта — монтаж канализации, ООО «Канализации Бел»"];
      active().forEach(function(s){ if(ans[s.id]) lines.push(s.q+" — "+ans[s.id]); });
      return lines.join("\n");
    }
    elO.addEventListener("click",function(e){
      var b=e.target.closest("button[data-v]"); if(!b) return;
      var s=active()[i];
      ans[s.id]=b.getAttribute("data-v");
      if(s.input){ var inp=elField.querySelector("input"); if(inp.value.trim()) ans.place=inp.value.trim(); }
      var list=active();
      if(i<list.length-1){ setTimeout(function(){ i++; render(); },140); } else { render(); }
    });
    elField.querySelector("input").addEventListener("input",function(e){
      var v=e.target.value.trim();
      if(v){ ans.place=v; elGo.disabled=false; } else { if(ans.place && ["Минск","Минская область","Другой регион"].indexOf(ans.place)===-1) delete ans.place; }
      summary(); elGo.disabled=!ans.place;
    });
    elBack.addEventListener("click",function(){ if(i>0){i--; render();} });
    elGo.addEventListener("click",function(){
      var t=text();
      if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t); }
      window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(t),"_blank","noopener");
      var n=$("#quizNote"); if(n){ n.textContent="Заявка собрана. Если чат не открылся — позвоните, продиктуем те же вопросы."; }
    });
    render();
  }

  /* схема: узлы */
  var sch=$("#sch");
  if(sch){
    var data={
      house:{t:"Дом",d:"Внутренняя разводка собирается в один выпуск — труба выходит через фундамент наружу.",l:["Разводка по стоякам и санузлам","Уклон и ревизии","Выпуск через фундамент"]},
      outlet:{t:"Выпуск из дома",d:"Точка, с которой начинается наружная часть. Здесь важны глубина и уклон — от них зависит, нужен ли насос.",l:["Проверяем глубину выпуска","Считаем уклон до септика","Подбираем диаметр трубы"]},
      pipe:{t:"Наружная труба",d:"Укладываем в траншею на песчаную подушку, с уклоном в сторону септика. Стыки герметичные.",l:["Траншея и подушка","Уклон по всей длине","Обратная засыпка"]},
      septic:{t:"Септик",d:"Накопительный или с почвенной доочисткой — подбираем по числу жильцов и режиму проживания.",l:["Подбор объёма","Монтаж и обвязка","Ввод в эксплуатацию"]},
      field:{t:"Поле фильтрации",d:"Для септиков с доочисткой: дренаж в грунте, который отводит очищенную воду.",l:["Расчёт по грунту","Дренажные трубы","Проверка уклона"]},
      well:{t:"Смотровой колодец",d:"Ставим на поворотах и длинных участках — для ревизии и прочистки без раскопок.",l:["Ревизия поворотов","Доступ для обслуживания","Герметичные вводы"]}
    };
    var pT=$("#schTitle"), pD=$("#schText"), pL=$("#schList");
    function show(k){
      var d=data[k]; if(!d) return;
      $$(".node",sch).forEach(function(n){ n.classList.toggle("on", n.getAttribute("data-k")===k); });
      pT.textContent=d.t; pD.textContent=d.d;
      pL.innerHTML=d.l.map(function(x){return "<li>"+x+"</li>"}).join("");
    }
    sch.addEventListener("click",function(e){
      var n=e.target.closest(".node"); if(!n) return;
      show(n.getAttribute("data-k"));
    });
    show("outlet");
  }

  /* форма */
  $$("form[data-wa]").forEach(function(f){
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var num=f.getAttribute("data-wa");
      var val=function(n){var el=f.querySelector("[name="+n+"]");return el?String(el.value||"").trim():""};
      var lines=["Заявка с сайта — ООО «Канализации Бел»"];
      if(val("name")) lines.push("Имя: "+val("name"));
      if(val("phone")) lines.push("Телефон: "+val("phone"));
      if(val("what")) lines.push("Что нужно: "+val("what"));
      if(val("people")) lines.push("Проживает человек: "+val("people"));
      if(val("place")) lines.push("Объект: "+val("place"));
      if(val("msg")) lines.push("Комментарий: "+val("msg"));
      window.open("https://wa.me/"+num+"?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener");
      var ok=$(".form__ok",f); if(ok) ok.classList.add("on");
    });
  });

  /* активная ссылка */
  (function(){
    var here=location.pathname.split("/").pop()||"index.html";
    $$(".nav a,.mnav a").forEach(function(a){
      if(a.getAttribute("href")===here){ a.classList.add("on"); }
    });
  })();
})();
