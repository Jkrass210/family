function isValidDropDownForm(container: HTMLElement): boolean {
    const input = container.querySelector('.drop-down-form-1__input');
    const button = container.querySelector('.drop-down-form-1__btn');
    const buttonText = button?.querySelector('.text');
    const optionsBox = container.querySelector('.drop-down-form-1__box');
    const options = container.querySelectorAll('.drop-down-form-1__pount');

    return Boolean(input && button && buttonText && optionsBox && options.length > 0);
}

export class DropDownForm {
    private container: HTMLElement;
    private input: HTMLInputElement;
    private button: HTMLButtonElement;
    private buttonText: HTMLElement;
    private optionsBox: HTMLElement;
    private options: NodeListOf<HTMLElement>;
    private isOpen = false;

    private static activeDropdown: DropDownForm | null = null;
    private static documentHandlersInitialized = false;
    private static preventNextOpen = false;

    constructor(container: HTMLElement) {
        this.container = container;
        this.input = container.querySelector('.drop-down-form-1__input') as HTMLInputElement;
        this.button = container.querySelector('.drop-down-form-1__btn') as HTMLButtonElement;
        this.buttonText = this.button.querySelector('.text') as HTMLElement;
        this.optionsBox = container.querySelector('.drop-down-form-1__box') as HTMLElement;
        this.options = container.querySelectorAll('.drop-down-form-1__pount') as NodeListOf<HTMLElement>;

        if (this.button.type !== 'button') {
            this.button.type = 'button';
        }

        this.init();

        if (!DropDownForm.documentHandlersInitialized) {
            DropDownForm.initDocumentHandlers();
            DropDownForm.documentHandlersInitialized = true;
        }
    }

    private init(): void {
        this.button.addEventListener('click', (e) => {
            if (DropDownForm.preventNextOpen) {
                DropDownForm.preventNextOpen = false;
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            e.preventDefault();
            e.stopPropagation();
            this.toggle();
        });

        this.options.forEach((option) => {
            option.addEventListener('click', () => {
                this.selectOption(option);
            });
        });
    }

    private toggle(): void {
        this.isOpen ? this.closeDropDown() : this.openDropDown();
    }

    private openDropDown(): void {
        if (DropDownForm.activeDropdown && DropDownForm.activeDropdown !== this) {
            DropDownForm.activeDropdown.closeDropDown();
        }

        this.isOpen = true;
        this.button.classList.add('active');
        this.optionsBox.classList.add('active');
        DropDownForm.activeDropdown = this;
    }

    private closeDropDown(): void {
        this.isOpen = false;
        this.button.classList.remove('active');
        this.optionsBox.classList.remove('active');

        if (DropDownForm.activeDropdown === this) {
            DropDownForm.activeDropdown = null;
        }
    }

    private selectOption(option: HTMLElement): void {
        const dataId = option.dataset.id ?? '';
        const text = option.textContent?.trim() || '';

        this.input.value = dataId;
        this.input.dataset.id = dataId;
        this.button.classList.add('chosen');
        this.buttonText.textContent = text;

        this.input.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
        this.input.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));

        this.options.forEach((opt) => opt.classList.remove('disabled'));
        option.classList.add('disabled');
        this.closeDropDown();
    }

    public close(): void {
        this.closeDropDown();
    }

    public getIsOpen(): boolean {
        return this.isOpen;
    }

    private static initDocumentHandlers(): void {
        document.addEventListener('pointerdown', (e) => {
            const active = DropDownForm.activeDropdown;
            if (!active) return;

            if (!active.container.isConnected) {
                DropDownForm.activeDropdown = null;
                return;
            }

            if (!active.container.contains(e.target as Node)) {
                active.closeDropDown();
                DropDownForm.preventNextOpen = true;
            }
        }, true);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && DropDownForm.activeDropdown) {
                DropDownForm.activeDropdown.closeDropDown();
                DropDownForm.preventNextOpen = true;
            }
        });
    }
}

export function initDropDownForm(root: ParentNode = document): void {
    const containers = root.querySelectorAll('.drop-down-form-1:not([data-dropdown-form-init])');

    containers.forEach((container) => {
        if (!isValidDropDownForm(container as HTMLElement)) {
            console.warn('Не все необходимые элементы найдены в drop-down-form-1');
            return;
        }

        container.setAttribute('data-dropdown-form-init', 'true');
        new DropDownForm(container as HTMLElement);
    });
}

if (typeof window !== 'undefined') {
    window.initDropDownForm = initDropDownForm;
}

document.addEventListener('content:loaded', (event) => {
    const root = (event as CustomEvent<{ root?: ParentNode }>).detail?.root ?? document;
    initDropDownForm(root);
});
