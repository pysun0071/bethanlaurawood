// 작품 상세페이지(works-작품명.html) 전용 스크립트
// LIST 버튼: 메인 사진만 남기고 화면을 지운 뒤 works로 돌아갑니다
// (works에서는 그 사진이 작아지며 원래 칸으로 들어갑니다 → transition.js)

// 아래쪽 큰 사진(detail-conB): 스크롤해서 화면에 들어오면 가운데에서 좌우로 밀어내듯 열립니다
(function () {
    var imgs = document.querySelectorAll(".detail-conB img");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!imgs.length || reduce || !("clipPath" in document.body.style)) return;

    var START = 40;   // 처음엔 양옆을 40%씩 가린 채(가운데 20%만 보임)
    var RANGE = 0.7;  // 사진 윗부분이 화면 아래에서 화면 높이의 70%만큼 올라오면 다 열림
    var ticking = false;

    function update() {
        ticking = false;
        var vh = window.innerHeight;
        imgs.forEach(function (img) {
            var top = img.getBoundingClientRect().top;
            var p = (vh - top) / (vh * RANGE);          // 0 → 1
            p = Math.max(0, Math.min(1, p));
            var eased = 1 - Math.pow(1 - p, 3);         // 처음엔 빠르게, 끝에선 부드럽게
            var side = (START * (1 - eased)).toFixed(2) + "%";
            img.style.clipPath = "inset(0 " + side + " 0 " + side + ")";
        });
    }

    function onScroll() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
})();

(function () {
    var list = document.querySelector('.detail-conB-btn a[href="works.html"]');
    var main = document.querySelector(".detail-conA-left img");
    if (!list || !window.PageTransition) return;

    list.addEventListener("click", function (e) {
        e.preventDefault();
        var page = location.pathname.split("/").pop(); // 예: works-criss-cross-kite.html
        PageTransition.toWorks(main, list.getAttribute("href"), decodeURIComponent(page));
    });
})();
