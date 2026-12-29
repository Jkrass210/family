import $ from 'jquery';
import 'jquery.inputmask';

export function initFormValidation(): void {
  console.log('Form validation module loaded');

  ($('.js-phone-mask') as any).inputmask('+7 999 999-99-99');

  const doc = $(document);
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  function setError($input: JQuery<HTMLElement>, message?: string): void {
    $input.addClass('error');

    const $errorText = $input.next('.input-error');
    if ($errorText.length) {
      if (!$errorText.data('default-text')) {
        $errorText.data('default-text', $errorText.text());
      }
      if (message) {
        $errorText.text(message);
      }
    }
  }

  function clearError($input: JQuery<HTMLElement>): void {
    $input.removeClass('error');

    const $errorText = $input.next('.input-error');
    if ($errorText.length) {
      const defaultText = $errorText.data('default-text');
      if (defaultText) {
        $errorText.text(defaultText as string);
      }
    }
  }

  function getAllowedExtensions($input: JQuery<HTMLInputElement>): string[] {
    if ($input.hasClass('js-file-img')) {
      return ['pdf', 'jpg', 'jpeg', 'png'];
    }
    if ($input.hasClass('js-file-doc')) {
      return ['pdf', 'doc', 'docx'];
    }
    return ['pdf', 'jpg', 'jpeg', 'png'];
  }

  function getFileParent($input: JQuery<HTMLInputElement>): JQuery<HTMLElement> {
    return $input.closest('.input-file, .static-form-1__label-file');
  }

  function renderFileList($parent: JQuery<HTMLElement>, input: HTMLInputElement): void {
    $parent.find('.input-file__files').remove();

    const files = Array.from(input.files || []);
    const $text = $parent.find('.castom .text');

    if (!files.length) {
      $parent.removeClass('file-selected');
      $text.text('Загрузить файлы');
      return;
    }

    const $filesBlock = $('<div class="input-file__files"></div>');

    files.forEach((file, index) => {
      const $fileItem = $(`
        <div class="input-file__item" data-index="${index}">
          <span class="input-file__name">${file.name}</span>
          <button type="button" class="input-file__remove">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8" fill="#64AC0F"/>
              <path d="M7 7L13 13M7 13L13 7" stroke="white" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      `);
      $filesBlock.append($fileItem);
    });

    const $insertAfter = $parent.find('.input-file__wrapp, .castom').last();
    if ($insertAfter.length) {
      $insertAfter.after($filesBlock);
    } else {
      $parent.append($filesBlock);
    }

    $parent.addClass('file-selected');
    $text.text(files.length === 1 ? files[0].name : `Выбрано файлов: ${files.length}`);
  }

  function validateAndMergeFiles(input: HTMLInputElement, $input: JQuery<HTMLInputElement>): boolean {
    const allowedExtensions = getAllowedExtensions($input);
    const newFiles = Array.from(input.files || []);
    if (!newFiles.length) return true;

    const existingFiles = input._files || [];
    const dt = new DataTransfer();
    let hasError = false;

    [...existingFiles, ...newFiles].forEach((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';

      if (!allowedExtensions.includes(extension) || file.size > MAX_FILE_SIZE) {
        hasError = true;
        return;
      }

      dt.items.add(file);
    });

    if (hasError || dt.files.length === 0) {
      $input.addClass('error');
      input.value = '';
      return false;
    }

    clearError($input);
    input.files = dt.files;
    input._files = Array.from(dt.files);
    return true;
  }

  // Валидация и накопление файлов
  doc.on('change', '.js-file', function (this: HTMLInputElement) {
    const input = this;
    const $input = $(this);
    const $parent = getFileParent($input);

    if (!validateAndMergeFiles(input, $input)) return;

    renderFileList($parent, input);
  });

  doc.on('click', '.input-file__remove', function () {
    const $item = $(this).closest('.input-file__item');
    const indexToRemove = $item.data('index') as number;
    const $parent = $(this).closest('.input-file, .static-form-1__label-file');
    const input = $parent.find('.js-file')[0] as HTMLInputElement | undefined;

    if (!input) return;

    const dt = new DataTransfer();
    const files = input._files || [];

    files.forEach((file, index) => {
      if (index !== indexToRemove) {
        dt.items.add(file);
      }
    });

    input.files = dt.files;
    input._files = Array.from(dt.files);
    clearError($(input));

    renderFileList($parent, input);
  });

  // Отправка формы
  doc.on('submit', '.js-form', function (e: JQuery.SubmitEvent) {
    console.log('Form submit');

    let errors = 0;
    const form = $(this);
    const requireds = form.find('.required');

    requireds.each(function (this: HTMLElement) {
      clearError($(this));
    });

    requireds.each(function (idx: number, input: HTMLElement) {
      const $input = $(input);
      const val = $input.val();
      const type = (input as HTMLInputElement).type;

      // Для чекбоксов проверяем состояние checked
      if (type === 'checkbox' && $input.hasClass('required-checkbox')) {
        if (!(input as HTMLInputElement).checked) {
          $input.addClass('error');
          errors++;
        }
        return; // Выходим из итерации для чекбоксов
      }

      // Для радиокнопок (radio) - особый случай
      if (type === 'radio' && $input.hasClass('required-radio')) {
        const name = (input as HTMLInputElement).name;
        // Проверяем, выбран ли хоть один radio с этим name
        const isRadioChecked = form.find(`input[name="${name}"]:checked`).length > 0;
        if (!isRadioChecked) {
          // Добавляем ошибку всем radio с этим именем
          form.find(`input[name="${name}"]`).addClass('error');
          errors++;
        }
        return;
      }

      // Для file-input проверяем наличие файлов
      if (type === 'file') {
        const fileInput = input as HTMLInputElement;
        if (!fileInput.files?.length) {
          $input.addClass('error');
          errors++;
        }
        return;
      }

      // Стандартная проверка для остальных полей
      if (
        typeof val === 'undefined' ||
        (typeof val === 'string' && val.length === 0) ||
        (Array.isArray(val) && val.length === 0)
      ) {
        $input.addClass('error');
        errors++;
        return;
      }

 
      const valString: string = typeof val === 'string' ? val : (Array.isArray(val) ? val.join(',') : String(val));

      if ($input.hasClass('required-phone')) {
        const phone = valString.replace(/\D+/g, '');
        if (phone.length < 11) {
          setError($input, 'Некорректный формат телефона');
          $input.addClass('error');
          errors++;
          return;
        }
      }

      if ($input.hasClass('required-mail')) {
        const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailReg.test(valString)) {
          setError($input, 'Некорректный формат e-mail');
          $input.addClass('error');
          errors++;
          return;
        }
      }

      if ($input.hasClass('required-evaluation')) {
        if (!/^[1-5]$/.test(valString)) {
          $input.addClass('error');
          errors++;
        }
      }
    });

    if (errors > 0) {
      e.preventDefault();
      //BX.closeWait();
    } else {
      //успешная отправка ищем в документе по id "send-reaction" и добавляем класс 'show' -- находится под футером
      /* $('.modal').removeClass('show');
      $('#send-reaction').addClass('show'); тут пока нет окна успешной отправки*/
    }
  });

  // Обработчик для снятия ошибки с чекбокса при клике
  doc.on('change', '.required-checkbox', function (this: HTMLInputElement) {
    if (this.checked) {
      $(this).removeClass('error');
    }
  });

  // Обработчик для снятия ошибки с радиокнопок при выборе
  doc.on('change', '.required-radio', function (this: HTMLInputElement) {
    const name = this.name;
    $(`input[name="${name}"]`).removeClass('error');
  });

  // Снятие ошибки при фокусе
  doc.on('focus', '.required', function (this: HTMLElement) {
    $(this).removeClass('error');
  });

  // Снятие ошибки при вводе
  doc.on('input', '.required', function (this: HTMLElement) {
    $(this).removeClass('error');
  });

  // Для select
  doc.on('change', 'select.required', function (this: HTMLSelectElement) {
    $(this).removeClass('error');
  });
}