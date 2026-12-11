// about.html 전용 스크립트 (애니메이션만 담당, 모양은 전부 style.css 에서)
// 1) conA: 인트로 문장을 단어 단위로 나눠, 페이지가 열릴 때 아래에서 한 단어씩 올라오게
// 2) 스크롤하면 [data-reveal] 요소가 화면에 들어올 때 is-in 클래스를 붙여 나타나게
//    (어떻게 나타나는지는 CSS 의 .is-in 규칙이 정함)

(function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
        document.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
        return;
    }

    // CSS가 등장 전 상태(숨김)를 적용하도록 표시 — 스크립트가 없으면 처음부터 다 보임
    document.documentElement.classList.add("has-motion");

    // 1) 인트로 문장 단어 나누기 --------------------------------------------
    var title = document.querySelector(".about-conA h2");
    if (title) {
        var words = title.textContent.trim().split(/\s+/);
        title.textContent = "";
        words.forEach(function (word, i) {
            var mask = document.createElement("span");
            var inner = document.createElement("span");
            mask.className = "about-word";
            inner.textContent = word;
            inner.style.transitionDelay = (0.15 + i * 0.06) + "s";
            mask.appendChild(inner);
            title.appendChild(mask);
            title.appendChild(document.createTextNode(" "));
        });
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { title.classList.add("is-in"); });
        });
    }

    // 2) 스크롤 등장 --------------------------------------------------------
    var targets = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
        targets.forEach(function (el) { el.classList.add("is-in"); });
        return;
    }

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

    targets.forEach(function (el) { io.observe(el); });
})();
