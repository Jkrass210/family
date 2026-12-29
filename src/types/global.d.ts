interface Window {
    Notyf: any;
    Swiper: any;
    initDropDownTabs?: (root?: ParentNode) => void;
    initDropDownForm?: (root?: ParentNode) => void;
    initSwiper?: (root?: ParentNode) => void;
    lazyLoadMedia?: (root?: ParentNode) => void;
}

interface HTMLInputElement {
    _files?: File[];
}