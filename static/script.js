// --- 1. STARTUP ANIMATION (AURA) ---
document.addEventListener('DOMContentLoaded', () => {
    anime({
        targets: '.container',
        translateY: [50, 0],       
        opacity: [0, 1],           
        duration: 1500,            
        easing: 'easeOutExpo'      
    });
});
// --- FILE NAAM DIKHANE WALA LOGIC ---
document.getElementById('pdf_file').addEventListener('change', function(e) {
    const fileText = document.getElementById('fileText');
    const fileLabel = document.getElementById('fileLabel');
    
    // Agar file select hui hai toh naam dikhao, nahi toh default text
    if (e.target.files.length > 0) {
        fileText.innerHTML = "📄 <b>" + e.target.files[0].name + "</b>";
        fileLabel.style.borderColor = "#a855f7"; // Border color change
        fileLabel.style.color = "#ffffff";
    } else {
        fileText.innerHTML = "📂 Click to Browse or Drop PDF";
        fileLabel.style.borderColor = "#6366f1";
    }
});
// --- 2. FORM SUBMIT & API CALL ---
document.getElementById('uploadForm').addEventListener('submit', async function(e) {
    e.preventDefault(); 
    
    const submitBtn = document.getElementById('submitBtn');
    const loader = document.getElementById('loader');
    const resultBox = document.getElementById('resultBox');
    const summaryText = document.getElementById('summaryText');

    // UI Loading mode
    submitBtn.disabled = true;
    submitBtn.innerText = "Processing...";
    loader.classList.remove('hidden');
    resultBox.classList.add('hidden');

    const formData = new FormData(this);

    try {
        const response = await fetch('/summarize', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            // Text formatting
            let formattedText = data.summary.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
            formattedText = formattedText.replace(/\n/g, '<br>');
            
            summaryText.innerHTML = formattedText;
            resultBox.classList.remove('hidden');

            // BONUS: Summary Box ka Animation
            anime({
                targets: '#resultBox',
                translateY: [20, 0],
                opacity: [0, 1],
                duration: 800,
                easing: 'easeOutQuad'
            });

        } else {
            alert("Error: " + data.error);
        }
    } catch (error) {
        alert("Server Error! Check Terminal.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "🚀 Summarize Document";
        loader.classList.add('hidden');
    }
});

// ==========================================
// --- 3. DOWNLOAD SUMMARY LOGIC ---
// ==========================================
document.getElementById('downloadBtn').addEventListener('click', function() {
    // 1. Summary ka text nikalna (bina HTML tags ke, sirf pure text)
    const textToSave = document.getElementById('summaryText').innerText;
    
    // 2. Ek file (Blob) create karna
    const blob = new Blob([textToSave], { type: "text/plain" });
    const link = document.createElement("a");
    
    // 3. Chupke se download trigger karna
    link.href = URL.createObjectURL(blob);
    link.download = "AI_Summary.txt"; // Tera file ka naam
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});