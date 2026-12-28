/* Shows "On this date in grunge" on the home page and on on-this-date.html.
   All entries live in on-this-date.json. To add one, add it there; nothing else needs to change.
   "date" is the day it happened (YYYY-MM-DD). An entry comes up each year on that month and day,
   and joins the archive once its day has passed, counting from "starts". */
(function(){
  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function $(id){return document.getElementById(id)}
  var cell=$('dateline'),note=$('note');

  function el(tag,cls,text){
    var n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text)n.textContent=text;
    return n;
  }
  function longDate(d){
    var p=d.split('-');
    return MONTHS[p[1]-1]+' '+Number(p[2])+', '+p[0];
  }
  function story(e,into){
    into.appendChild(el('p','story',e.text));
    var box=el('div','sources'),list=el('ul');
    box.appendChild(el('p','','Sources'));
    e.sources.forEach(function(s){
      var li=el('li'),a=el('a','',s.name);
      a.href=s.url;a.target='_blank';a.rel='noopener';
      li.appendChild(a);list.appendChild(li);
    });
    box.appendChild(list);into.appendChild(box);
  }
  function feature(e){
    var a=el('article','today');
    a.appendChild(el('p','when',longDate(e.date)));
    a.appendChild(el(cell?'h3':'h2','',e.headline));
    story(e,a);
    $('today').appendChild(a);
  }
  function past(e){
    var a=el('article','entry');
    a.appendChild(el('p','when',longDate(e.date)));
    a.appendChild(el('h3','',e.headline));
    story(e,a);
    $('past').appendChild(a);
  }

  /* Today's entries, or the most recent one if today has none, plus the older ones, newest first. */
  function pick(data){
    var now=new Date(),year=now.getFullYear();
    var md=('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
    var todays=data.entries.filter(function(e){return e.date.slice(5)===md});
    var older=data.entries.filter(function(e){return e.date.slice(5)!==md}).map(function(e){
      var day=e.date.slice(5);
      return {e:e,last:(day<md?year:year-1)+'-'+day};
    }).filter(function(x){return x.last>=data.starts}).sort(function(a,b){
      return a.last<b.last?1:a.last>b.last?-1:0;
    }).map(function(x){return x.e});
    var isToday=todays.length>0;
    var name=MONTHS[now.getMonth()]+' '+now.getDate(),text;
    if(isToday)text='Today is '+name+'.';
    else if(older.length){
      text='Nothing for '+name+'. Here is the most recent one.';
      todays=[older.shift()];
    }else text='The first entry goes up on '+longDate(data.starts)+'.';
    return {show:todays,older:older,note:text,isToday:isToday};
  }

  function render(data){
    var p=pick(data);
    p.show.forEach(feature);
    note.textContent=p.note;
    if(cell){
      /* Home page: the cell stays hidden unless there is something to read. */
      cell.hidden=!p.show.length;
      note.hidden=p.isToday;
      $('more').hidden=!p.older.length;
      return;
    }
    p.older.forEach(past);
    $('archive').hidden=!p.older.length;
    if(location.hash==='#archive')$('archive').scrollIntoView();
  }

  fetch('on-this-date.json').then(function(r){
    if(!r.ok)throw new Error(r.status);
    return r.json();
  }).then(render).catch(function(err){
    console.error(err);
    note.textContent="The entries didn't load. Please refresh to try again.";
  });
})();
