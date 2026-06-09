let allNews = [];
let currentFilter = "All";
let bookmarks = JSON.parse(localStorage.getItem("giftAccBookmarks") || "[]");
let tracker = JSON.parse(localStorage.getItem("giftAccTracker") || "{}");

const topics = [
  "English Grammar", "Vocabulary", "General Awareness", "Indian Polity",
  "Indian History", "Geography", "Economy Basics", "Current Affairs",
  "Defence Awareness", "General Mental Ability", "Mathematics Basics", "SSB Awareness"
];

async function loadNews(){
  document.getElementById("loader").style.display = "block";
  document.getElementById("loader").innerText = "Loading live current affairs...";
  try{
    const res = await fetch("/api/current-affairs");
    const data = await res.json();
    if(!data.success) throw new Error(data.message);
    allNews = data.news;
    document.getElementById("todayCount").innerText = data.total;
    document.getElementById("lastUpdated").innerText = data.updatedAt.split(",")[1]?.trim() || "Now";
    renderNews();
    renderQuiz();
    document.getElementById("loader").style.display = "none";
  }catch(err){
    document.getElementById("loader").innerText = "Could not fetch live news. Make sure backend is running and internet is connected.";
  }
}

function filterNews(cat){
  currentFilter = cat;
  document.querySelectorAll(".filter").forEach(btn => btn.classList.remove("active"));
  event.target.classList.add("active");
  renderNews();
}

function renderNews(){
  const grid = document.getElementById("newsGrid");
  grid.innerHTML = "";
  allNews
    .filter(n => currentFilter === "All" || n.category === currentFilter)
    .slice(0, 30)
    .forEach((n, index) => {
      grid.innerHTML += `
      <div class="news-card">
        <span class="tag">${n.category}</span>
        <span class="tag important">${n.accImportance}</span>
        <h3>${n.title}</h3>
        <p>${n.summary}</p>
        <p><b>Revision:</b> ${n.revisionNote}</p>
        <div class="actions">
          <button class="small" onclick="bookmarkNews(${index})">Bookmark</button>
          <a href="${n.link}" target="_blank"><button class="small link">Read Source</button></a>
        </div>
      </div>`;
    });
}

function bookmarkNews(i){
  const item = allNews[i];
  if(!bookmarks.find(b => b.title === item.title)){
    bookmarks.push(item);
    localStorage.setItem("giftAccBookmarks", JSON.stringify(bookmarks));
  }
  renderBookmarks();
}

function renderBookmarks(){
  document.getElementById("bookmarkCount").innerText = bookmarks.length;
  const list = document.getElementById("bookmarkList");
  if(bookmarks.length === 0){
    list.innerHTML = `<div class="news-card"><h3>No bookmarks yet</h3><p>Save important news for revision.</p></div>`;
    return;
  }
  list.innerHTML = "";
  bookmarks.forEach((b, i) => {
    list.innerHTML += `
    <div class="news-card">
      <span class="tag">${b.category}</span>
      <h3>${b.title}</h3>
      <p>${b.revisionNote}</p>
      <button class="small" onclick="removeBookmark(${i})">Remove</button>
    </div>`;
  });
}

function removeBookmark(i){
  bookmarks.splice(i,1);
  localStorage.setItem("giftAccBookmarks", JSON.stringify(bookmarks));
  renderBookmarks();
}

function renderTracker(){
  const grid = document.getElementById("topicGrid");
  grid.innerHTML = "";
  topics.forEach(t => {
    const status = tracker[t] || "Not Started";
    grid.innerHTML += `
    <div class="topic">
      <span class="tag">${status}</span>
      <h3>${t}</h3>
      <p>Track preparation status for ${t}.</p>
      <div class="actions">
        <button class="small" onclick="setStatus('${t}','Not Started')">Not Started</button>
        <button class="small" onclick="setStatus('${t}','In Progress')">In Progress</button>
        <button class="small" onclick="setStatus('${t}','Completed')">Completed</button>
      </div>
    </div>`;
  });
  updateProgress();
}

function setStatus(topic,status){
  tracker[topic] = status;
  localStorage.setItem("giftAccTracker", JSON.stringify(tracker));
  renderTracker();
}

function updateProgress(){
  const completed = topics.filter(t => tracker[t] === "Completed").length;
  const percent = Math.round((completed/topics.length)*100);
  document.getElementById("progressValue").innerText = percent + "%";
  document.querySelector(".circle").style.background = `conic-gradient(#21d4fd 0 ${percent}%, rgba(255,255,255,.13) ${percent}% 100%)`;
  document.getElementById("completedCount").innerText = completed;
}

function renderQuiz(){
  const quizBox = document.getElementById("quizBox");
  const questions = allNews.slice(0,5).map(n => n.mcq);
  if(questions.length === 0){
    quizBox.innerHTML = "<h3>Quiz will appear after live news loads.</h3>";
    return;
  }
  quizBox.innerHTML = "";
  questions.forEach((q, qi) => {
    quizBox.innerHTML += `<h3>Q${qi+1}. ${q.question}</h3>`;
    q.options.forEach(opt => {
      quizBox.innerHTML += `<div class="option" onclick="checkQuiz(this,'${opt}','${q.answer}')">${opt}</div>`;
    });
  });
}

function checkQuiz(el,opt,ans){
  if(opt === ans){ el.classList.add("correct"); }
  else{ el.classList.add("wrong"); }
}

renderTracker();
renderBookmarks();
loadNews();
