// about.html 전용 스크립트
// 1) conA: 마우스를 따라다니는 "CLICK TO MOVE" 커서
// 2) conE: 가로로 넘기는 사진 줄(Swiper) + 동그란 화살표 커서

(function () {
    // area 위에 마우스가 있는 동안 cursor가 마우스를 따라다니고,
    // section에 is-hover 클래스가 붙어 CSS가 커서를 보여 줍니다.
    function customCursor(section, areas, cursor) {
        if (!section || !cursor) return;

        areas.forEach(function (area) {
            area.addEventListener("mousemove", function (e) {
                cursor.style.left = e.clientX + "px";
                cursor.style.top = e.clientY + "px";
            });
            area.addEventListener("mouseenter", function (e) {
                cursor.style.left = e.clientX + "px";
                cursor.style.top = e.clientY + "px";
                section.classList.add("is-hover");
            });
            area.addEventListener("mouseleave", function () {
                section.classList.remove("is-hover", "is-drag");
            });
            area.addEventListener("mousedown", function () {
                section.classList.add("is-drag");
            });
        });
        window.addEventListener("mouseup", function () {
            section.classList.remove("is-drag");
        });
    }

    // 0) 헤더 높이를 재서 CSS 변수 --header-h 로 넘김 (히어로가 한 화면에 딱 맞도록)
    var header = document.querySelector("header");
    function setHeaderH() {
        if (header) document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    }
    setHeaderH();
    window.addEventListener("resize", setHeaderH);

    // 1) conA: CLICK TO MOVE
    var conA = document.querySelector(".about-conA");
    if (conA) {
        customCursor(conA, conA.querySelectorAll(".about-conA-video"), conA.querySelector(".about-conA-cursor"));
    }

    // 2) conE: 사진 줄마다 Swiper 실행 + 화살표 커서
    var conE = document.querySelector(".about-conE");
    if (conE) {
        var slides = conE.querySelectorAll(".about-conE-slide");

        if (window.Swiper) {
            slides.forEach(function (el) {
                new Swiper(el, {
                    slidesPerView: "auto", // 사진 폭은 CSS(PC 46vw / 모바일 96vw)로 정합니다
                    spaceBetween: 6,
                    loop: true,
                    speed: 600
                });
            });
        }

        customCursor(conE, slides, conE.querySelector(".about-conE-cursor"));
    }
})();
