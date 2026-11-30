// works.html 전용 스크립트
// 1) conA 정렬 버튼: 누른 분류의 작품만 남깁니다 (사진 격자 + 목록 둘 다)
// 2) conB: 목록에 마우스를 올리면 그 작품만 진해지고, 왼쪽 사진 칸에 정보 카드가 뜹니다
//          (반대로 사진 칸에 올려도 목록의 같은 작품이 진해집니다)

(function () {
    var buttons = document.querySelectorAll(".works-conA-sort button");
    var left = document.querySelector(".works-conB-left");
    var right = document.querySelector(".works-conB-right");
    if (!left || !right) return;

    var items = left.querySelectorAll(".works-conB-item");
    var rows = right.querySelectorAll("li");

    // 1) 정렬 버튼 -------------------------------------------------------
    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            var filter = button.getAttribute("data-filter");

            buttons.forEach(function (b) { b.classList.remove("is-active"); });
            button.classList.add("is-active");

            [items, rows].forEach(function (list) {
                list.forEach(function (el) {
                    el.hidden = filter !== "all" && el.getAttribute("data-category") !== filter;
                });
            });

            left.scrollTop = 0;
            right.scrollTop = 0;
        });
    });

    // 상세페이지가 있는 작품(data-href)은 누르면 그 페이지로 이동
    // (transition.js: 그 작품 사진이 커지며 상세페이지 메인 사진 자리로 갑니다)
    function itemOf(href) {
        return left.querySelector('.works-conB-item[data-href="' + href + '"]');
    }

    document.querySelectorAll(".works-conB [data-href]").forEach(function (el) {
        el.addEventListener("click", function () {
            var href = el.getAttribute("data-href");
            var item = itemOf(href);
            if (window.PageTransition && item) {
                PageTransition.toDetail(item.querySelector("img"), href);
            } else {
                window.location.href = href;
            }
        });
    });

    // 상세페이지에서 LIST로 돌아왔을 때: 그 작품 칸이 보이게 스크롤한 뒤 작아지는 효과
    if (window.PageTransition) {
        PageTransition.arriveWorks(function (href) {
            var item = itemOf(href);
            if (!item) return null;
            if (left.scrollHeight > left.clientHeight) {
                // PC: 왼쪽 격자 안에서 스크롤
                left.scrollTop = item.offsetTop - (left.clientHeight - item.offsetHeight) / 2;
            } else {
                // 모바일: 페이지 전체 스크롤
                var r = item.getBoundingClientRect();
                window.scrollTo(0, window.scrollY + r.top - (window.innerHeight - r.height) / 2);
            }
            return item;
        });
    }

    // 2) 목록 <-> 사진 연결 ------------------------------------------------
    // box(스크롤되는 칸) 안에서 el이 안 보이면 보이도록 스크롤
    function scrollInto(box, el) {
        var top = el.offsetTop;
        var bottom = top + el.offsetHeight;
        if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) {
            box.scrollTo({ top: top, behavior: "smooth" });
        }
    }

    function activate(index, from) {
        var item = left.querySelector('.works-conB-item[data-index="' + index + '"]');
        var row = right.querySelector('li[data-index="' + index + '"]');
        right.classList.add("is-hovering");
        item.classList.add("is-active");
        row.classList.add("is-active");
        if (from === "row") scrollInto(left, item);
        if (from === "item") scrollInto(right, row);
    }

    function clear() {
        right.classList.remove("is-hovering");
        left.querySelectorAll(".is-active").forEach(function (el) { el.classList.remove("is-active"); });
        right.querySelectorAll(".is-active").forEach(function (el) { el.classList.remove("is-active"); });
    }

    rows.forEach(function (row) {
        row.addEventListener("mouseenter", function () {
            clear();
            activate(row.getAttribute("data-index"), "row");
        });
        row.addEventListener("mouseleave", clear);
    });

    items.forEach(function (item) {
        item.addEventListener("mouseenter", function () {
            if (window.innerWidth < 768) return; // 모바일은 사진만
            clear();
            activate(item.getAttribute("data-index"), "item");
        });
        item.addEventListener("mouseleave", clear);
    });
})();
