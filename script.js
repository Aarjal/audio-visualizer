const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let circular = true;

document.getElementById("mode").onclick = () => {
    circular = !circular;
};
file.onchange = () => { 
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};

let audioCtx;
let analyzer;
let data;

audio.onplay = () => { 
    if (!audioCtx) { // this makes sure everything is only initialized once
        audioCtx = new AudioContext(); 

        const source = audioCtx.createMediaElementSource(audio); 
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); 
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 128;

        data = new Uint8Array(analyzer.frequencyBinCount); 

        draw();    }

    audioCtx.resume();
};

function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (circular) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = 90;

        // Inner ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius - 10, 0, Math.PI * 2);
        ctx.strokeStyle = "#785238";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Circular spectrum
        ctx.strokeStyle = "#C9A44C";
        ctx.lineWidth = 3;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#C9A44C";

        for (let i = 0; i < data.length; i++) {
            const angle = i / data.length * Math.PI * 2;
            const height = 5 + data[i] / 2;

            const x1 = centerX + Math.cos(angle) * radius;
            const y1 = centerY + Math.sin(angle) * radius;

            const x2 = centerX + Math.cos(angle) * (radius + height);
            const y2 = centerY + Math.sin(angle) * (radius + height);

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }

        ctx.shadowBlur = 0;

    } else {
        const barWidth = canvas.width / data.length;
        ctx.fillStyle = "#C9A44C";

        for (let i = 0; i < data.length; i++) {
            const height = data[i];

            ctx.fillRect(
                i * barWidth,
                canvas.height - height,
                barWidth - 1,
                height
            );
        }
    }

    requestAnimationFrame(draw);
}

