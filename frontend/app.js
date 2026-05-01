// 🔁 CHANGE THIS AFTER DEPLOYMENT
const ws = new WebSocket('https://noise-monitor-8un7.onrender.com');

const tablesDiv = document.getElementById('tables');
const charts = [];

// Create 15 charts
for (let i = 0; i < 15; i++) {

    const container = document.createElement('div');
    container.className = 'table';

    const title = document.createElement('h3');
    title.innerText = 'Table ' + (i + 1);

    const canvas = document.createElement('canvas');
    canvas.id = 'chart-' + i;

    container.appendChild(title);
    container.appendChild(canvas);
    tablesDiv.appendChild(container);

    const ctx = canvas.getContext('2d');

    charts[i] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Volume',
                data: [],
                borderWidth: 2,
                fill: false
            }]
        },
        options: {
            animation: false,
            scales: {
                y: {
                    min: 0,
                    max: 150
                }
            }
        }
    });
}

// Receive data from server
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    data.forEach((vol, i) => {
        const chart = charts[i];

        chart.data.labels.push('');
        chart.data.datasets[0].data.push(vol);

        // Keep last 20 points
        if (chart.data.labels.length > 20) {
            chart.data.labels.shift();
            chart.data.datasets[0].data.shift();
        }

        chart.update();
    });
};


// 🎤 MICROPHONE FUNCTION
async function startMic(tableId) {

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    source.connect(analyser);
    analyser.fftSize = 256;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    setInterval(() => {

        analyser.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
        }

        let volume = sum / dataArray.length;

        ws.send(JSON.stringify({
            tableId: tableId,
            volume: volume
        }));

    }, 300);
}

// 👉 Run this on each table computer
// startMic(0);  // Table 1
// startMic(1);  // Table 2
// ...
// startMic(14); // Table 15
