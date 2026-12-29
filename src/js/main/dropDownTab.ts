export class DropDownTab {
    private container: HTMLElement;
    private btn: HTMLElement;
    private box: HTMLElement;
    private isActive: boolean = false;

    private static activeDropdown: DropDownTab | null = null;
    private static documentHandlersInitialized = false;
    private static preventNextOpen = false;

    constructor(container: HTMLElement) {
        this.container = container;
        this.btn = container.querySelector('.drop-down-tab__btn') as HTMLElement;
        this.box = container.querySelector('.drop-down-tab__box') as HTMLElement;

        if (this.btn && this.box) {
            this.init();
        }

        if (!DropDownTab.documentHandlersInitialized) {
            DropDownTab.initDocumentHandlers();
            DropDownTab.documentHandlersInitialized = true;
        }
    }

    private init(): void {
        this.container.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const boxBtn = target.closest('.drop-down-tab__box-btn');

            if (boxBtn && this.box.contains(boxBtn)) {
                e.preventDefault();
                e.stopPropagation();
                this.selectButton(boxBtn as HTMLElement);
                return;
            }

            const clickedBtn = target.closest('.drop-down-tab__btn');
            if (!clickedBtn || clickedBtn !== this.btn) {
                return;
            }

            if (DropDownTab.preventNextOpen) {
                DropDownTab.preventNextOpen = false;
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            e.stopPropagation();
            this.toggle();
        });
    }

    private toggle(): void {
        this.isActive ? this.closeDropdown() : this.openDropdown();
    }

    private openDropdown(): void {
        if (DropDownTab.activeDropdown && DropDownTab.activeDropdown !== this) {
            DropDownTab.activeDropdown.closeDropdown();
        }

        this.btn.classList.add('active');
        this.box.classList.add('active');
        this.isActive = true;
        DropDownTab.activeDropdown = this;
    }

    private closeDropdown(): void {
        this.btn.classList.remove('active');
        this.box.classList.remove('active');
        this.isActive = false;

        if (DropDownTab.activeDropdown === this) {
            DropDownTab.activeDropdown = null;
        }
    }

    private selectButton(button: HTMLElement): void {
        const boxBtns = this.container.querySelectorAll('.drop-down-tab__box-btn');
        boxBtns.forEach(btn => btn.classList.remove('disabled'));
        button.classList.add('disabled');

        const textTarget =
            this.container.querySelector('.drop-down-tab__btn i') ||
            this.container.querySelector('.drop-down-tab__btn .text');

        if (textTarget) {
            textTarget.textContent = button.textContent?.trim() || '';
        }

        this.closeDropdown();
    }

    public close(): void {
        this.closeDropdown();
    }

    public getIsActive(): boolean {
        return this.isActive;
    }

    public static closeAll(): void {
        if (DropDownTab.activeDropdown) {
            DropDownTab.activeDropdown.closeDropdown();
        }
    }

    private static initDocumentHandlers(): void {
        document.addEventListener('pointerdown', (e) => {
            const active = DropDownTab.activeDropdown;
            if (!active) return;

            if (!active.container.isConnected) {
                DropDownTab.activeDropdown = null;
                return;
            }

            const isInside = active.container.contains(e.target as Node);

            if (!isInside) {
                active.closeDropdown();
                DropDownTab.preventNextOpen = true;
            }
        }, true);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && DropDownTab.activeDropdown) {
                DropDownTab.activeDropdown.closeDropdown();
                DropDownTab.preventNextOpen = true;
            }
        });
    }
}

export function initDropDownTabs(root: ParentNode = document): void {
    const containers = root.querySelectorAll('.drop-down-tab:not([data-dropdown-tab-init])');

    containers.forEach(container => {
        container.setAttribute('data-dropdown-tab-init', 'true');
        new DropDownTab(container as HTMLElement);
    });
}

if (typeof window !== 'undefined') {
    window.initDropDownTabs = initDropDownTabs;
}

document.addEventListener('content:loaded', (event) => {
    const root = (event as CustomEvent<{ root?: ParentNode }>).detail?.root ?? document;
    initDropDownTabs(root);
});
