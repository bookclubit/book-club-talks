(() => {
    'use strict';

    const scene = document.getElementById('cardsScene');
    const status = document.getElementById('cardsStatus');
    const hand = scene.querySelector('.is-card-reach');
    const action = scene.querySelector('.is-card-action');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const order = [5, 2, 10, 4, 7];
    const stack = [];
    const sorted = [];
    let busy = false;

    const sortedX = (index) => 105 + index * 157;
    const cardY = 226;
    const stackX = 1334;
    const translate = (x, y) => `translate(${x}px, ${y}px)`;
    const move = (element, transform, duration, keyframes = []) => {
        if (reducedMotion.matches) {
            element.style.transform = transform;
            return Promise.resolve();
        }
        const start = { transform: element.style.transform };
        const animation = element.animate([start, ...keyframes, { transform }], {
            duration,
            easing: 'cubic-bezier(.36, 0, .24, 1)',
            fill: 'both',
        });
        return animation.finished.then(() => {
            element.style.transform = transform;
            animation.cancel();
        });
    };

    function reset() {
        scene.querySelectorAll('.is-playing-card').forEach((card) => card.remove());
        sorted.length = 0;
        order.forEach((value, index) => {
            const card = document.createElement('span');
            const rank = document.createElement('span');
            const suit = document.createElement('span');
            card.className = 'is-playing-card is-face-down';
            card.setAttribute('aria-hidden', 'true');
            rank.textContent = value;
            suit.className = 'is-card-suit';
            suit.textContent = '♣';
            card.append(rank, suit);
            const depth = order.length - index - 1;
            const x = stackX + depth * 5;
            const y = cardY + depth * 5;
            card.style.zIndex = order.length - index;
            card.style.transform = translate(x, y);
            scene.append(card);
            stack.push({ value, card, x, y });
        });
        scene.setAttribute('aria-label', 'Взять следующую карту');
        action.textContent = '↙';
        status.textContent = '';
    }

    async function insertCard() {
        if (busy) return;
        if (stack.length === 0) {
            reset();
            return;
        }

        busy = true;
        scene.setAttribute('aria-busy', 'true');
        const { value, card, x, y } = stack.shift();
        let slot = sorted.findIndex((entry) => entry.value > value);
        if (slot === -1) slot = sorted.length;
        const destination = sortedX(slot);
        const liftY = cardY - 142;

        try {
            if (!reducedMotion.matches) {
                hand.style.opacity = '1';
                hand.style.transform = translate(x + 197, y - 216);
                await move(hand, translate(x + 40, y - 95), 260);
            }
            card.classList.remove('is-face-down');
            card.style.zIndex = '21';
            await Promise.all([
                move(card, translate(destination, liftY), 450, [
                    { transform: translate(x - 110, liftY - 25), offset: .24 },
                ]),
                move(hand, translate(destination + 40, liftY - 95), 450, [
                    { transform: translate(x - 70, liftY - 120), offset: .24 },
                ]),
            ]);

            for (let index = sorted.length - 1; index >= slot; index--) {
                await move(sorted[index].card, translate(sortedX(index + 1), cardY), 200);
            }

            await Promise.all([
                move(card, translate(destination, cardY), 245),
                move(hand, translate(destination + 40, cardY - 95), 245),
            ]);
            card.style.zIndex = '10';
            sorted.splice(slot, 0, { value, card });

            if (stack.length === 0) {
                scene.setAttribute('aria-label', 'Раздать карты заново');
                action.textContent = '↺';
            }
            status.textContent = `В руке: ${sorted.map((entry) => entry.value).join(', ')}. В стопке: ${stack.length}.`;
            await move(hand, translate(destination + 135, cardY - 257), 180);
        } finally {
            hand.style.opacity = '0';
            busy = false;
            scene.removeAttribute('aria-busy');
        }
    }

    scene.addEventListener('click', insertCard);
    scene.addEventListener('keydown', (event) => {
        if (event.key === ' ') event.stopPropagation();
    });
    reset();

    const hints = [...document.querySelectorAll('.is-property button')];
    const closeHints = () => hints.forEach((hint) => hint.setAttribute('aria-expanded', 'false'));
    hints.forEach((hint) => {
        hint.addEventListener('click', () => {
            const open = hint.getAttribute('aria-expanded') === 'true';
            closeHints();
            hint.setAttribute('aria-expanded', String(!open));
        });
        hint.addEventListener('keydown', (event) => {
            if (event.key === ' ') event.stopPropagation();
            if (event.key === 'Escape') {
                closeHints();
                hint.blur();
            }
        });
    });
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.is-property')) closeHints();
    });
})();
