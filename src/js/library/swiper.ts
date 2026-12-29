import Swiper from 'swiper';
import { A11y, Navigation, Thumbs } from 'swiper/modules';

window.Swiper = Swiper;

type SwiperElement = HTMLElement & { swiper?: Swiper };

function destroySwiperElement(element: SwiperElement | null): void {
    if (element?.swiper) {
        element.swiper.destroy(true, true);
    }
}

function destroySwipersIn(root: ParentNode): void {
    root.querySelectorAll<SwiperElement>('.swiper-container, .swiper').forEach((element) => {
        destroySwiperElement(element);
    });
}

function initBusinessHistorySwipers(root: ParentNode): void {
    const historyBlock = root.querySelector('.swiper-business-history');
    if (!historyBlock) return;

    const mainElement = historyBlock.querySelector<SwiperElement>('.swiper-business-history_main');
    const previewElement = historyBlock.querySelector<SwiperElement>('.swiper-business-history_preview');

    if (!mainElement || !previewElement) return;

    destroySwiperElement(previewElement);
    destroySwiperElement(mainElement);

    const navGroup = historyBlock.querySelector('.swiper-business-history_main-group-btn');

    const previewSwiper = new Swiper(previewElement, {
        modules: [A11y],
        breakpoints: {
            320: { slidesPerView: 'auto', spaceBetween: 4 },
            991: { slidesPerView: 3.2, spaceBetween: 12 },
            1050: { slidesPerView: 3.8, spaceBetween: 16 },
            1400: { slidesPerView: 4, spaceBetween: 24 },
        },
        watchSlidesProgress: true,
    });

    new Swiper(mainElement, {
        modules: [Navigation, Thumbs, A11y],
        slidesPerView: 1,
        spaceBetween: 20,
        noSwiping: true,
        noSwipingClass: 'swiper-slide',
        breakpoints: {
            991: {
                noSwiping: false,
            },
        },
        navigation: {
            nextEl: navGroup?.querySelector<HTMLElement>('.swiper-btn-type-1.--next') ?? null,
            prevEl: navGroup?.querySelector<HTMLElement>('.swiper-btn-type-1.--prev') ?? null,
        },
        thumbs: {
            swiper: previewSwiper,
        },
    });
}

function initHistorySlider(slider: HTMLElement): void {
    destroySwiperElement(slider);

    const swiper = new Swiper(slider, {
        loop: false,
        slidesPerView: 'auto',
        breakpoints: {
            320: { slidesPerView: 'auto', spaceBetween: 20 },
            991: { slidesPerView: 'auto', spaceBetween: 20 },
            1400: { slidesPerView: 'auto', spaceBetween: 24 },
        },
    });

    const slides = Array.from(slider.querySelectorAll<HTMLElement>('.swiper-slide'));
    let activeIndex = 0;
    let isAnimating = false;

    swiper.update();
    swiper.slideTo(activeIndex, 0, false);

    const setActive = (index: number) => {
        slides.forEach((slide) => slide.classList.remove('slide-active'));
        slides[index]?.classList.add('slide-active');
        activeIndex = index;
    };

    setActive(swiper.activeIndex);

    const animateToSlide = (index: number) => {
        if (isAnimating || index === activeIndex) return;
        isAnimating = true;

        const oldSlide = slides[activeIndex];
        const newSlide = slides[index];

        newSlide?.classList.add('slide-active');
        oldSlide?.classList.remove('slide-active');

        setTimeout(() => {
            swiper.update();
            swiper.slideTo(index, 200, false);
            activeIndex = index;
            isAnimating = false;
        }, 600);
    };

    slides.forEach((slide, index) => {
        slide.addEventListener('click', () => {
            animateToSlide(index);
        });
    });

    const nextBtn = slider.querySelector<HTMLElement>('.swiper-arrow-next');
    const prevBtn = slider.querySelector<HTMLElement>('.swiper-arrow-prev');

    nextBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        animateToSlide(Math.min(activeIndex + 1, slides.length - 1));
    });

    prevBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        animateToSlide(Math.max(activeIndex - 1, 0));
    });
}

function getSliderNavigation(slider: HTMLElement) {
    return {
        nextEl: slider.querySelector<HTMLElement>('.swiper-arrow-next'),
        prevEl: slider.querySelector<HTMLElement>('.swiper-arrow-prev'),
    };
}

export function initSwiper(root: ParentNode = document): void {
    destroySwipersIn(root);
    initBusinessHistorySwipers(root);

    const sliders = root.querySelectorAll<HTMLElement>('.swiper-container');

    sliders.forEach((slider) => {
        if (slider.classList.contains('swiper-history')) {
            initHistorySlider(slider);
            return;
        }

        let uniqueOptions: Record<string, unknown> = {};

        if (slider.classList.contains('swiper-gallery')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                slidesPerView: 1,
                spaceBetween: 20,
                navigation: getSliderNavigation(slider),
            };
        }

        if (slider.classList.contains('swiper-numbers')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                navigation: getSliderNavigation(slider),
                breakpoints: {
                    320: {
                        slidesPerView: 1,
                        spaceBetween: 20,
                        autoHeight: true,
                    },
                    991: {
                        slidesPerView: 2,
                        spaceBetween: 20,
                        autoHeight: false,
                    },
                    1400: {
                        slidesPerView: 3,
                        spaceBetween: 24,
                    },
                },
            };
        }

        if (slider.classList.contains('swiper-family')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                navigation: getSliderNavigation(slider),
                breakpoints: {
                    320: { slidesPerView: 1, spaceBetween: 20 },
                    600: { slidesPerView: 2, spaceBetween: 20 },
                    991: { slidesPerView: 2.6, spaceBetween: 20 },
                    1400: { slidesPerView: 4, spaceBetween: 24 },
                },
            };
        }

        if (slider.classList.contains('swiper-catd-info-tab')) {
            const sliderContainer = slider.closest('.catd-info-tab__box-swiper');

            if (sliderContainer) {
                uniqueOptions = {
                    modules: [Navigation, A11y],
                    a11y: true,
                    navigation: {
                        nextEl: sliderContainer.querySelector<HTMLElement>('.swiper-arrow-next'),
                        prevEl: sliderContainer.querySelector<HTMLElement>('.swiper-arrow-prev'),
                    },
                    breakpoints: {
                        320: { slidesPerView: 1.3, spaceBetween: 12 },
                        600: { slidesPerView: 2, spaceBetween: 16 },
                        991: { slidesPerView: 4, spaceBetween: 16 },
                        1400: { slidesPerView: 4.3, spaceBetween: 16 },
                    },
                };
            }
        }

        if (slider.classList.contains('swiper-events')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                navigation: getSliderNavigation(slider),
                breakpoints: {
                    320: { slidesPerView: 1, spaceBetween: 20 },
                    600: { slidesPerView: 2, spaceBetween: 20 },
                    991: { slidesPerView: 2.1, spaceBetween: 20 },
                    1400: { slidesPerView: 3, spaceBetween: 24 },
                },
            };
        }

        if (slider.classList.contains('swiper-business-history_gallery')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                navigation: {
                    nextEl: slider.querySelector<HTMLElement>('.swiper-btn-type-2.--next'),
                    prevEl: slider.querySelector<HTMLElement>('.swiper-btn-type-2.--prev'),
                },
                slidesPerView: 1,
                spaceBetween: 8,
            };
        }

        if (slider.classList.contains('swiper-photo-gallery')) {
            uniqueOptions = {
                modules: [Navigation, A11y],
                a11y: true,
                breakpoints: {
                    320: { slidesPerView: 1.4, spaceBetween: 12 },
                    450: { slidesPerView: 2, spaceBetween: 16 },
                    600: { slidesPerView: 2.6, spaceBetween: 24 },
                    1100: { slidesPerView: 3, spaceBetween: 24 },
                },
            };
        }

        new Swiper(slider, uniqueOptions);
    });
}

if (typeof window !== 'undefined') {
    window.initSwiper = initSwiper;
}

document.addEventListener('content:loaded', (event) => {
    const root = (event as CustomEvent<{ root?: ParentNode }>).detail?.root ?? document;
    initSwiper(root);
});
