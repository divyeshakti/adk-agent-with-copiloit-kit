document.addEventListener('DOMContentLoaded', () => {
    const memeImage = document.getElementById('memeImage');
    const changeMemeBtn = document.getElementById('changeMemeBtn');

    const memeUrls = [
        "https://i.imgflip.com/1bh9.jpg", // One Does Not Simply
        "https://i.imgflip.com/26am.jpg", // Distracted Boyfriend
        "https://i.imgflip.com/39prx6.jpg", // Woman Yelling at Cat
        "https://i.imgflip.com/1bh9.jpg" // back to original for example
    ];

    let currentMemeIndex = 0;

    changeMemeBtn.addEventListener('click', () => {
        currentMemeIndex = (currentMemeIndex + 1) % memeUrls.length;
        memeImage.src = memeUrls[currentMemeIndex];
        console.log('Meme changed! Hello World from JS console!');
    });

    console.log("Hello World! Meme app loaded.");
});