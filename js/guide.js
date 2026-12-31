(function(){var k='cp-city';function set(v){document.documentElement.dataset.show=v;document.querySelectorAll('.cityset button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v)});try{localStorage.setItem(k,v)}catch(e){}}var v='both';try{v=localStorage.getItem(k)||'both'}catch(e){}document.addEventListener('click',function(ev){var b=ev.target.closest('.cityset button');if(b)set(b.dataset.v)});document.addEventListener('DOMContentLoaded',function(){set(v)});set(v)})();
document.addEventListener('click',function(ev){var b=ev.target.closest('.chips button');if(!b)return;var box=b.closest('.in');var f=b.dataset.f;
box.querySelectorAll('[data-g]').forEach(function(g){g.hidden=f!=='*'&&g.dataset.g!==f});box.querySelectorAll('.chips button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});
document.addEventListener('DOMContentLoaded',function(){if(location.hash){var d=document.querySelector(location.hash);if(d&&d.tagName==='DETAILS')d.open=true}});
(function(){var P={"find": "I'm looking for {role} work in {city}. I come from content and production in music and entertainment. Find current openings that fit. Check company career pages first, since applying there gets interviews more often than job boards, then Creative Boom, Podnews, Music Business Worldwide and EntertainmentCareers.net. For each role give the title, company, location, pay if listed, a link to the employer's own posting and one line on why it fits. Only include postings you can open today. Also search related titles: for booking, entertainment producer, booking producer, talent partnerships, talent relations, casting and talent buyer; for artist and label relations, head of music, music partnerships, repertoire and campaign manager, artist and label services and creator partnerships.{me}", "resume": "Rewrite my résumé for the job posting below. Use one column, standard headings and plain dates, with no tables or graphics. Use the posting's words only where they truly describe what I did. Name my part on each project and say when a team did the work. Don't invent anything; ask me if something is missing. Suggest which projects belong on my reel, one reel per kind of work, each told as the problem, what I changed and what happened. If I book talent, add a short list: specialty, city and years; shoots or episodes and usual lead time; eight to 12 public bookings with series, month, role and link; one hard save; and the kinds of relationships I hold, without names. Leave out fees, private contacts and anything unreleased.\n\nRole: {role}, {city}\n\nPosting:\n{post}{me}", "note": "Help me write a short note to someone I've worked with, asking whether they know of {role} openings in {city} or who is hiring. Keep it to four sentences, warm and direct, with no hard sell. Give me two versions.{me}", "interview": "I have an interview for a {role} role in {city}. Using the posting below, list the eight questions I'm most likely to get. For each, help me build an answer from my own work: the problem, what I changed, what happened. Then give me three good questions to ask them.\n\nPosting:\n{post}{me}", "plan": "Help me plan this week of my job search for {role} work in {city}. Keep the search to set hours: three short sessions on job boards and company pages, and the rest for making things and talking to people. Give me a day-by-day plan with no more than three tasks a day, including one person to reach out to and one thing to make or go see.{me}", "make": "I work in content and production and want to make something new to show while I look for {role} work in {city}. Suggest three small projects I could finish in two weeks using free community studios, library gear or just a phone, and give me a simple plan for the first one.{me}"};var box=document.getElementById('assistant');if(!box)return;var $=function(i){return document.getElementById(i)};function build(){var t=box.dataset.task,role=$('ja-role').value.trim()||'[the role you want]',post=$('ja-post').value.trim()||'[paste the posting here]',me=$('ja-me').value.trim();var s=P[t].split('{role}').join(role).split('{city}').join(({'Open to anywhere':'any city','Remote':'a remote setup'})[$('ja-city').value]||$('ja-city').value).split('{post}').join(post).split('{me}').join(me?'\n\nAbout me:\n'+me:'');$('ja-out').value=s;$('ja-msg').textContent=''}box.addEventListener('click',function(ev){var b=ev.target.closest('.tasks button');if(!b)return;box.dataset.task=b.dataset.t;box.querySelectorAll('.tasks button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});build()});['ja-role','ja-city','ja-post','ja-me'].forEach(function(i){$(i).addEventListener('input',build)});try{var c=localStorage.getItem('cp-city');if(c==='la')$('ja-city').value='Los Angeles';else if(c==='ny')$('ja-city').value='New York';else $('ja-city').value='Open to anywhere'}catch(e){}$('ja-copy').addEventListener('click',function(){var o=$('ja-out');function ok(){$('ja-msg').textContent='Copied.'}function fb(){o.focus();o.select();var d=false;try{d=document.execCommand('copy')}catch(e){}$('ja-msg').textContent=d?'Copied.':'Selected. Copy it with your keyboard or long-press.'}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(o.value).then(ok,fb)}else fb()});build()})();
document.addEventListener('click',function(ev){var b=ev.target.closest('.nx .picks button');if(!b)return;var box=b.closest('.nx');box.querySelectorAll('[data-pick]').forEach(function(u){u.hidden=u.dataset.pick!==b.dataset.p});box.querySelectorAll('.picks button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});document.addEventListener('click',function(ev){var c=ev.target.closest('.cityset button'),s=document.getElementById('ja-city');if(!c||!s)return;if(c.dataset.v==='ny')s.value='New York';else if(c.dataset.v==='la')s.value='Los Angeles';else if(s.value==='New York'||s.value==='Los Angeles')s.value='Open to anywhere';else return;s.dispatchEvent(new Event('input'))});(function(){var s=document.getElementById('ja-city');if(!s)return;s.addEventListener('change',function(){var m={'New York':'ny','Los Angeles':'la','Open to anywhere':'both','Remote':'both'}[s.value];var b=m&&document.querySelector('.cityset button[data-v="'+m+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()})})();
/* The crew form. It sends to the same Google Form as before, so answers land in the same private sheet.
   Google doesn't let another site read its reply, so the checks here match the form's own rules before anything is sent. */
(function () {
  var form = document.getElementById("crewform"), msg = document.getElementById("crewmsg");
  if (!form) return;
  var button = form.querySelector("button"), boxes = [].slice.call(form.querySelectorAll("[type=checkbox]"));
  var other = document.getElementById("cf-other"), CITY = "entry.592614218";
  function checkCity() {
    var ok = other.value.trim() || boxes.some(function (b) { return b.checked; });
    boxes[0].setCustomValidity(ok ? "" : "Choose at least one city, or type another one below.");
  }
  function checkBlank() {
    form.querySelectorAll("[required]").forEach(function (f) { f.setCustomValidity(f.value && !f.value.trim() ? "Please fill this in." : ""); });
  }
  form.addEventListener("input", function () { checkCity(); checkBlank(); });
  checkCity();
  function say(text, link) {
    msg.textContent = text;
    if (link) {
      var a = document.createElement("a");
      a.href = form.action.replace("formResponse", "viewform"); a.target = "_blank"; a.rel = "noopener"; a.textContent = "use the Google form";
      msg.append(" Try again, or ", a, ".");
    }
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (button.disabled || document.getElementById("cf-trap").value) return;
    var body = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { if (String(v).trim()) body.append(k, String(v).trim()); });
    if (other.value.trim()) { body.append(CITY, "__other_option__"); body.append(CITY + ".other_option_response", other.value.trim()); }
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 20000);
    button.disabled = true; button.textContent = "Sending"; say("");
    fetch(form.action, { method: "POST", mode: "no-cors", credentials: "omit", body: body, signal: stop.signal }).then(function () {
      form.hidden = true; form.reset(); say("Thank you. Your details have been sent."); msg.focus();
    }, function () {
      say("That didn't send. Your answers are still here.", true);
    }).then(function () { clearTimeout(timer); button.disabled = false; button.textContent = "Add yourself"; });
  });
})();
