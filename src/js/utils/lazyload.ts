const getBgImage = (dataBg: string): string => {
    const bgImages = dataBg.split(',').map(image => image.trim());
    const windowWidth = window.innerWidth;
    return windowWidth < 991 ? bgImages[1] : bgImages[0];
};

let sharedObserver: IntersectionObserver | null = null;
let lcpHandled = false;

function loadEntry(target: Element, observer: IntersectionObserver): void {
    // Обработка изображений
    const picture = target.closest("picture");
    if (picture) {
        const img = picture.querySelector("img.lazy-img") as HTMLImageElement | null;
        const sources = picture.querySelectorAll("source[data-srcset]");

        sources.forEach((source) => {
            const htmlSource = source as HTMLSourceElement;
            htmlSource.srcset = htmlSource.dataset.srcset || "";
            htmlSource.removeAttribute("data-srcset");
        });

        if (img?.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
            img.classList.remove("lazy-img");
            img.onload = () => {
                img.style.opacity = '1';
            };
        }

        if (img) observer.unobserve(img);
        return;
    }

    // Обработка видео
    const video = target as HTMLVideoElement;
    if (video.tagName === 'VIDEO' && video.dataset.src) {
        const sources = video.querySelectorAll<HTMLSourceElement>("source[data-src]");
        sources.forEach(source => {
            source.src = source.dataset.src || "";
            source.removeAttribute("data-src");
        });

        video.load();

        video.src = video.dataset.src;
        video.removeAttribute("data-src");
        video.classList.remove("lazy-video");
        observer.unobserve(video);
        return;
    }

    // Обработка фонов (data-bg)
    const bgElement = target as HTMLElement;
    if (bgElement.dataset.bg) {
        const bgImage = getBgImage(bgElement.dataset.bg);
        bgElement.style.backgroundImage = `url(${bgImage})`;
        bgElement.removeAttribute("data-bg");
        observer.unobserve(bgElement);
    }
}

function getObserver(): IntersectionObserver | null {
    if (!("IntersectionObserver" in window)) return null;

    if (!sharedObserver) {
        sharedObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    loadEntry(entry.target, obs);
                }
            });
        }, {
            rootMargin: '0px 0px 200px 0px',
            threshold: 0.01
        });
    }

    return sharedObserver;
}

function loadImmediately(root: ParentNode): void {
    root.querySelectorAll<HTMLImageElement>("img.lazy-img").forEach(img => {
        img.src = img.dataset.src || "";
        img.removeAttribute("data-src");
        img.classList.remove("lazy-img");
    });

    root.querySelectorAll<HTMLSourceElement>("source[data-srcset]").forEach((source) => {
        source.srcset = source.dataset.srcset || "";
        source.removeAttribute("data-srcset");
    });

    root.querySelectorAll<HTMLVideoElement>("video.lazy-video").forEach(video => {
        video.src = video.dataset.src || "";
        video.removeAttribute("data-src");
        video.classList.remove("lazy-video");

        const sources = video.querySelectorAll<HTMLSourceElement>("source[data-src]");
        sources.forEach(source => {
            source.src = source.dataset.src || "";
            source.removeAttribute("data-src");
        });

        video.load();
    });

    root.querySelectorAll<HTMLElement>("[data-bg]").forEach(el => {
        el.style.backgroundImage = `url(${getBgImage(el.dataset.bg || "")})`;
        el.removeAttribute("data-bg");
    });
}

function handleLcp(): void {
    if (lcpHandled) return;
    lcpHandled = true;

    const lcpElement = document.querySelector<HTMLElement>('.lcp-element');
    if (!lcpElement) return;

    if (lcpElement.tagName === 'IMG') {
        const preloadLink = document.createElement('link');
        preloadLink.rel = 'preload';
        preloadLink.as = 'image';
        preloadLink.href = (lcpElement as HTMLImageElement).src;
        document.head.appendChild(preloadLink);
    } else if (lcpElement.tagName === 'VIDEO') {
        const preloadLink = document.createElement('link');
        preloadLink.rel = 'preload';
        preloadLink.as = 'video';
        preloadLink.href = (lcpElement as HTMLVideoElement).src;
        document.head.appendChild(preloadLink);
    }

    if (lcpElement.tagName === 'IMG' && lcpElement.getBoundingClientRect().top < window.innerHeight) {
        const img = lcpElement as HTMLImageElement;
        if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.classList.remove('lazy-img');
        }
    }
}

export function lazyLoadMedia(root: ParentNode = document): void {
    const observer = getObserver();

    if (!observer) {
        loadImmediately(root);
        handleLcp();
        return;
    }

    root.querySelectorAll<HTMLImageElement>("img.lazy-img").forEach(img => observer.observe(img));
    root.querySelectorAll<HTMLVideoElement>("video.lazy-video").forEach(video => observer.observe(video));
    root.querySelectorAll<HTMLElement>("[data-bg]").forEach(el => observer.observe(el));

    handleLcp();
}

if (typeof window !== 'undefined') {
    window.lazyLoadMedia = lazyLoadMedia;
}

document.addEventListener('content:loaded', (event) => {
    const root = (event as CustomEvent<{ root?: ParentNode }>).detail?.root ?? document;
    lazyLoadMedia(root);
});
