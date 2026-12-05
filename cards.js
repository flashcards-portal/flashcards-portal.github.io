const cards = document.querySelectorAll(".card");

cards.forEach((card, index) => {

    //------------------------------------
    // Начальные координаты
    //------------------------------------

    const startX = card.offsetLeft;
    const startY = card.offsetTop;

    //------------------------------------
    // Случайные параметры
    //------------------------------------

    const speed =
        0.3 + Math.random() * 0.5;

    const amplitude =
        20 + Math.random() * 35;

    const rotate =
        4 + Math.random() * 8;

    let time =
        Math.random() * 100;

    //------------------------------------
    // Переворот
    //------------------------------------

    const inner =
        card.querySelector(".card-inner");

    function flipCard() {

        inner.style.transition =
            "transform .9s cubic-bezier(.22,1,.36,1)";

        inner.style.transform =
            "rotateY(180deg)";

        setTimeout(() => {

            inner.style.transform =
                "rotateY(360deg)";

        }, 2800);

    }

    setInterval(

        flipCard,

        8000 + Math.random() * 7000

    );

    //------------------------------------
    // Плавание
    //------------------------------------

    function animate() {

        time += speed * 0.01;

        const x =
            Math.sin(time) * amplitude;

        const y =
            Math.cos(time * 1.25) * amplitude;

        const r =
            Math.sin(time) * rotate;

        card.style.transform =

            `translate(${x}px,${y}px)
             rotate(${r}deg)`;

        requestAnimationFrame(animate);

    }

    animate();

});
