// Пробел на заголовке раскрывает правило RAM, как в обычном аккордеоне.
document.querySelector('[data-demo="ram-rules"]').addEventListener('keydown', event => {
    if (event.key === ' ' && event.target.matches('summary')) {
        event.stopPropagation();
    }
});

// На слайдах расчёта используется один и тот же псевдокод.
const insertionCode = document.querySelector('#insertion-cost .cost-code');
document.querySelectorAll('[data-insertion-pseudocode]').forEach(container => {
    const code = insertionCode.cloneNode(true);
    const skipped = (container.dataset.skippedRows ?? '').split(' ');
    code.querySelectorAll('[data-cost-row]').forEach(row => {
        row.classList.toggle('cost-skipped', skipped.includes(row.dataset.costRow));
    });
    container.append(code);
});

document.querySelectorAll('.cost-comparison').forEach(comparison => {
    const rows = [...comparison.querySelectorAll('[data-cost-row]')].map(element => ({
        element,
        numbers: element.dataset.costRow.split(' '),
        isCode: element.closest('.cost-code') !== null,
    }));

    function highlightRow(target) {
        const element = target instanceof Element ? target.closest('[data-cost-row]') : null;
        const selected = rows.find(row => row.element === element);
        const numbers = selected?.numbers ?? [];
        rows.forEach(row => {
            const related = row.numbers.some(number => numbers.includes(number));
            const paired = row === selected || row.isCode !== selected?.isCode;
            row.element.classList.toggle('is-linked', related && paired);
        });
    }

    comparison.addEventListener('pointerover', event => {
        highlightRow(event.target.closest('[data-cost-row]') ?? document.activeElement);
    });
    comparison.addEventListener('pointerleave', () => highlightRow(document.activeElement));
    comparison.addEventListener('focusin', event => highlightRow(event.target));
    comparison.addEventListener('focusout', event => highlightRow(event.relatedTarget));
});

document.querySelectorAll('.coefficient').forEach(coefficient => {
    const button = coefficient.querySelector('button');
    const show = () => coefficient.removeAttribute('data-dismissed');

    coefficient.addEventListener('pointerenter', show);
    coefficient.addEventListener('focusin', show);
    button.addEventListener('click', () => {
        show();
        button.focus();
    });
    button.addEventListener('keydown', event => {
        if (event.key === ' ') event.stopPropagation();
    });
});

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.slide.active .coefficient:is(:hover, :focus-within)').forEach(coefficient => {
        coefficient.setAttribute('data-dismissed', '');
    });
});
