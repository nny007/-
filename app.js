/**
 * Daily Quote Generator Logic
 */

const canvas = document.getElementById('quoteCanvas');
const ctx = canvas.getContext('2d');
const quoteInput = document.getElementById('quoteInput');
const dateInput = document.getElementById('dateInput');
const signatureInput = document.getElementById('signatureInput');
const fontOptions = document.querySelectorAll('.font-option');
const downloadBtn = document.getElementById('downloadBtn');
const voiceBtn = document.getElementById('voiceBtn');

// State
let state = {
    text: "今天又是新的一天！😄",
    date: new Date(),
    fontFamily: "Noto Sans SC",
    bgColor: "#ffffff",
    textColor: "#333333",
    signature: "your name"
};

// Initialization
function init() {
    // Set default values based on new request from user image
    dateInput.valueAsDate = state.date;
    if (signatureInput) signatureInput.value = state.signature;
    quoteInput.value = state.text;

    // Initial Draw
    draw();

    // Event Listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Text Input
    quoteInput.addEventListener('input', (e) => {
        state.text = e.target.value || "请输入文本...";
        draw();
    });

    // Signature Input
    if (signatureInput) {
        signatureInput.addEventListener('input', (e) => {
            state.signature = e.target.value;
            draw();
        });
    }

    // Date Input
    dateInput.addEventListener('change', (e) => {
        state.date = new Date(e.target.value);
        draw();
    });

    // Font Selection
    fontOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            fontOptions.forEach(b => b.classList.remove('active'));
            // Add to clicked
            btn.classList.add('active');
            // Update state
            state.fontFamily = btn.dataset.font;
            draw();
        });
    });

    // Voice Input
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'zh-CN'; // Default Chinese

        recognition.onstart = () => {
            voiceBtn.classList.add('recording');
        };

        recognition.onend = () => {
            voiceBtn.classList.remove('recording');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;

            // Append or replace? Let's replace for now or append if not empty
            if (quoteInput.value.length > 0) {
                quoteInput.value += " " + transcript;
            } else {
                quoteInput.value = transcript;
            }

            // Trigger input event manually
            quoteInput.dispatchEvent(new Event('input'));
        };

        voiceBtn.addEventListener('click', () => {
            recognition.start();
        });
    } else {
        voiceBtn.style.display = 'none';
        console.log("Speech recognition not supported");
    }

    // Download
    downloadBtn.addEventListener('click', downloadImage);
}

// Core Drawing Logic
function draw() {
    // 1. Draw Background (Binder Style)
    drawBinderBackground();

    // 2. Draw Calendar Header (Top Part)
    drawHeader();

    // 3. Draw Main Text (Center)
    drawQuote();

    // 4. Draw Footer (Signature)
    drawFooter();
}

function drawBinderBackground() {
    // White Paper Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Thick Black Border (Outer)
    const borderWidth = 30; // 30px thick black border
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = "#1a1a1a";
    // strokeRect draws centered on the path, so we offset by half width
    ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth);

    // Top Binder Bar (Solid Black Block at top)
    const topBarHeight = 120;
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, canvas.width, topBarHeight);

    // Binder Holes (White circles inside the black bar)
    const holeRadius = 25;
    const holeY = topBarHeight / 2;
    ctx.fillStyle = "#ffffff";

    // Left Hole
    ctx.beginPath();
    ctx.arc(100, holeY, holeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Right Hole
    ctx.beginPath();
    ctx.arc(canvas.width - 100, holeY, holeRadius, 0, Math.PI * 2);
    ctx.fill();
}

function drawHeader() {
    const day = state.date.getDate().toString();
    const year = state.date.getFullYear();
    const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
    const month = months[state.date.getMonth()];
    const weekDays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    const weekDay = weekDays[state.date.getDay()];

    const center = canvas.width / 2;
    // Content starts below the top bar (120px) + some padding
    const topMargin = 240;

    // 1. "今日灵感" Header
    ctx.font = "bold 72px 'Noto Sans SC', sans-serif";
    ctx.fillStyle = "#1a1a1a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("今日灵感", center, topMargin);

    // 2. Separator Line
    ctx.beginPath();
    ctx.moveTo(center - 200, topMargin + 60);
    ctx.lineTo(center + 200, topMargin + 60);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Big Day Number "6"
    ctx.fillStyle = "#1a1a1a";
    // Using Times New Roman to ensure lining figures (numbers aligned on baseline)
    ctx.font = "bold 280px 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Big Number at same place
    ctx.fillText(day, center, topMargin + 240);

    // 4. Date Info: "FEBRUARY 2026 星期五"
    ctx.font = "500 32px 'Noto Sans SC', sans-serif";
    ctx.letterSpacing = "0.05em";
    ctx.fillStyle = "#555";
    // Moved UP: Was +520, now +420 (Bring closer to big number)
    ctx.fillText(`${month} ${year}   ${weekDay}`, center, topMargin + 420);

    // Small separator below date
    ctx.beginPath();
    // Moved UP: Was +570, now +470
    ctx.moveTo(center - 40, topMargin + 470);
    ctx.lineTo(center + 40, topMargin + 470);
    ctx.strokeStyle = "#ddd";
    ctx.lineWidth = 3;
    ctx.stroke();
}

function drawQuote() {
    const text = state.text;
    const x = canvas.width / 2;
    const y = 760; // Moved UP (was 840) to center better vertically
    const maxWidth = 680;
    const lineHeight = 65;

    ctx.font = `42px '${state.fontFamily}'`;
    ctx.fillStyle = "#333";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    wrapText(ctx, text, x, y, maxWidth, lineHeight);
}

// Draw Footer (Signature with Pen)
function drawFooter() {
    const signatureText = state.signature || "";
    if (!signatureText) return;

    const x = canvas.width / 2;
    const y = canvas.height - 180; // Bottom margin

    // Signature Text - Larger size requested (60px)
    ctx.font = "60px 'Reenie Beanie', cursive";
    ctx.fillStyle = "#666";
    ctx.textAlign = "center";
    ctx.fillText(signatureText, x, y);

    // Draw Pen Icon
    const metrics = ctx.measureText(signatureText);
    const penX = x + (metrics.width / 2) + 30;

    ctx.font = "50px serif"; // Larger pen
    ctx.textAlign = "left";
    ctx.fillText("✒️", penX, y);
}

// Helper: Wrap Text (Hybrid for English/Chinese)
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const sections = text.split('\n');
    let cursorY = y;

    sections.forEach(section => {
        // Preserves spacing by splitting with capture group
        const segments = section.split(/(\s+)/);
        let line = '';

        segments.forEach(segment => {
            // Check if adding this segment fits
            const testLine = line + segment;
            const metrics = ctx.measureText(testLine);

            if (metrics.width > maxWidth) {
                // If the segment ITSELF is huge (e.g. a long Chinese sentence with no spaces),
                // we must split it char by char.
                if (ctx.measureText(segment).width > maxWidth) {
                    const chars = segment.split('');
                    chars.forEach(char => {
                        if (ctx.measureText(line + char).width > maxWidth) {
                            ctx.fillText(line, x, cursorY);
                            line = char;
                            cursorY += lineHeight;
                        } else {
                            line += char;
                        }
                    });
                } else {
                    // Standard English word wrap: push this word to next line
                    ctx.fillText(line, x, cursorY);
                    line = segment.trimStart(); // simple fix
                    cursorY += lineHeight;
                }
            } else {
                line = testLine;
            }
        });

        ctx.fillText(line, x, cursorY);
        cursorY += lineHeight;
    });
}

function downloadImage() {
    const link = document.createElement('a');
    link.download = `daily-quote-${state.date.toISOString().split('T')[0]}.png`;
    link.href = canvas.toDataURL();
    link.click();
}

// Start
window.onload = init;
