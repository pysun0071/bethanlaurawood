// 페이지 전환 효과 (works <-> 작품 상세페이지)
// 누른 사진이 그 자리에서 커지며 상세페이지 메인 사진 자리로 가고,
// 상세페이지 LIST 버튼을 누르면 반대로 작아지며 works 사진 칸으로 돌아갑니다.
//
// 페이지를 넘어가도 "어디서 왔는지"를 기억하려고 sessionStorage 를 씁니다.
// (막혀 있는 브라우저에서는 효과 없이 그냥 페이지만 넘어갑니다)

var PageTransition = (function () {
    var KEY = "blw-transition";
    var DURATION = 800; // ms
    var EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

    function reduceMotion() {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function save(data) {
        try { sessionStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
    }

    function take() {
        try {
            var v = sessionStorage.getItem(KEY);
            sessionStorage.removeItem(KEY);
            return v ? JSON.parse(v) : null;
        } catch (e) { return null; }
    }

    function rectOf(el) {
        var r = el.getBoundingClientRect();
        return { top: r.top, left: r.left, width: r.width, height: r.height };
    }

    function rem() {
        return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    }

    // 상세페이지(맨 위) 메인 사진이 놓일 자리 = style.css 의 detail-conA 값과 같아야 합니다
    //  - 모바일: 헤더 바로 아래, 화면 폭 가득, 정사각형
    //  - PC(768px~): 헤더 아래 0.5rem, 왼쪽 30px, 폭 = (화면 폭 - 60px) x 32%, 정사각형
    //  (상세페이지는 맨 위에서 열리므로, 지금 페이지가 스크롤돼 있어도 화면 기준 위치는 같음)
    function detailMainRect() {
        var header = document.querySelector("header");
        var headerBottom = header ? header.offsetTop + header.offsetHeight : 0;
        var vw = document.documentElement.clientWidth;
        if (window.innerWidth < 768) {
            return { top: headerBottom, left: 0, width: vw, height: vw };
        }
        var w = (vw - 60) * 0.32;
        return { top: headerBottom + 0.5 * rem(), left: 30, width: w, height: w };
    }

    function pageColor() {
        var c = getComputedStyle(document.body).backgroundColor;
        return (!c || c === "rgba(0, 0, 0, 0)" || c === "transparent") ? "#fff" : c;
    }

    function makeOverlay(opacity) {
        var o = document.createElement("div");
        o.style.cssText = "position:fixed;inset:0;z-index:9998;pointer-events:none;background:" + pageColor() + ";opacity:" + opacity;
        document.body.appendChild(o);
        return o;
    }

    function makeClone(src, rect) {
        var img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.style.cssText = "position:fixed;z-index:9999;margin:0;object-fit:cover;pointer-events:none;" +
            "top:" + rect.top + "px;left:" + rect.left + "px;width:" + rect.width + "px;height:" + rect.height + "px";
        document.body.appendChild(img);
        return img;
    }

    function px(r) {
        return { top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px" };
    }

    // 애니메이션이 끝나면 다음으로 (혹시 끝났다는 신호가 늦어도 시간이 지나면 넘어감)
    function done(anim, ms) {
        return new Promise(function (resolve) {
            var called = false;
            function go() { if (!called) { called = true; resolve(); } }
            anim.finished.then(go, go);
            setTimeout(go, ms + 100);
        });
    }

    // 사진 하나를 from 자리에서 to 자리로 움직입니다
    function fly(clone, from, to) {
        return done(clone.animate([px(from), px(to)], { duration: DURATION, easing: EASE, fill: "forwards" }), DURATION);
    }

    function fade(el, from, to, ms) {
        return done(el.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing: "ease", fill: "forwards" }), ms);
    }

    // works -> 상세: 누른 사진(img)이 커지며 메인 자리로
    function toDetail(img, href) {
        if (reduceMotion() || !img || !img.animate || !save({ dir: "to-detail" })) {
            window.location.href = href;
            return;
        }
        var from = rectOf(img);
        var overlay = makeOverlay(0);
        var clone = makeClone(img.currentSrc || img.src, from);
        fade(overlay, 0, 1, DURATION * 0.6);
        fly(clone, from, detailMainRect()).then(function () {
            window.location.href = href;
        });
    }

    // 상세 -> works: 메인 사진만 남기고 나머지를 지운 뒤 works로
    function toWorks(mainImg, href, workHref) {
        var from = mainImg ? rectOf(mainImg) : null;
        if (reduceMotion() || !mainImg || !mainImg.animate || !save({ dir: "to-works", href: workHref, rect: from })) {
            window.location.href = href;
            return;
        }
        var overlay = makeOverlay(0);
        makeClone(mainImg.currentSrc || mainImg.src, from);
        fade(overlay, 0, 1, 350).then(function () {
            window.location.href = href;
        });
    }

    // works에 돌아왔을 때: 메인 자리에서 작아지며 그 작품 사진 칸으로
    function arriveWorks(findItem) {
        var data = take();
        document.documentElement.classList.remove("is-returning");
        if (!data || data.dir !== "to-works") return;

        var item = findItem(data.href);
        var img = item && item.querySelector("img");
        if (!img || !img.animate) return;

        var to = rectOf(img);
        var from = data.rect || detailMainRect();
        var overlay = makeOverlay(1);
        var clone = makeClone(img.currentSrc || img.src, from);
        img.style.visibility = "hidden";
        fade(overlay, 1, 0, DURATION);
        fly(clone, from, to).then(function () {
            img.style.visibility = "";
            clone.remove();
            overlay.remove();
        });
    }

    return {
        toDetail: toDetail,
        toWorks: toWorks,
        arriveWorks: arriveWorks,
        take: take
    };
})();
