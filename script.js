document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. ตัวแปรอ้างอิง (คงชื่อเดิมไว้) ---
    const langBtn = document.getElementById('lang-switch');
    const btnGo = document.getElementById('btn-go');
    const btnAuto = document.getElementById('btn-auto');
    const btnManual = document.getElementById('btn-manual');
    const btnCalcAuto = document.getElementById('btn-calc-action'); 
    const btnCalcManual = document.getElementById('btn-calc-manual'); // ใช้ ID ที่เติมใหม่
    const btnSeeResults = document.getElementById('btn-see-results');
    const btnSave = document.getElementById('btn-save-img');
    const backButtons = document.querySelectorAll('.btn-back');
    
    let currentLang = 'en';

    // --- 2. ฟังก์ชันสลับภาษา (คง Logic เดิมของคุณไว้) ---
    function changeLanguage() {
        currentLang = (currentLang === 'en') ? 'th' : 'en';
        const isTh = (currentLang === 'th');
        langBtn.innerText = isTh ? 'EN' : 'TH';

        document.querySelectorAll('[data-th]').forEach(el => {
            el.innerText = isTh ? el.getAttribute('data-th') : el.getAttribute('data-en');
            el.style.fontFamily = isTh ? "'Mitr', sans-serif" : "'Rubik', sans-serif";
        });

        document.querySelectorAll('[data-th-ph]').forEach(input => {
            input.placeholder = isTh ? input.getAttribute('data-th-ph') : input.getAttribute('data-en-ph');
        });
        updateResultPage();
    }

    function goToPage(targetId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        const target = document.getElementById(targetId);
        if (target) target.classList.remove('hidden');
    }

    // --- 3. ฟังก์ชันคำนวณ (คงเดิม) ---
    function calculateGoal(type) {
        let price, itemName, months, savingsPerMonth;
        if (type === 'auto') {
            itemName = document.getElementById('auto-item').value;
            price = Number(document.getElementById('auto-price').value);
            months = Number(document.getElementById('month-select').value);
            savingsPerMonth = price / months;
        } else {
            itemName = document.getElementById('manual-item').value;
            price = Number(document.getElementById('manual-price').value);
            savingsPerMonth = Number(document.getElementById('manual-savings').value); 
            if (!price || !savingsPerMonth) {
                alert(currentLang === 'th' ? "กรุณากรอกราคาและจำนวนเงินที่ออมด้วยนะ" : "Please enter price and savings");
                return false;
            }
            months = Math.ceil(price / savingsPerMonth);
        }
        localStorage.setItem('targetItem', itemName || "-");
        localStorage.setItem('targetPrice', price);
        localStorage.setItem('targetMonths', months);
        localStorage.setItem('finalSavings', savingsPerMonth.toFixed(2));
        return true; 
    }

    function updateResultPage() {
        const item = localStorage.getItem('targetItem');
        const price = localStorage.getItem('targetPrice');
        const months = localStorage.getItem('targetMonths');
        const savings = localStorage.getItem('finalSavings');
        const isTh = (currentLang === 'th');

        const resItem = document.getElementById('res-item-name');
        if (resItem) resItem.innerText = item;
        document.getElementById('res-price').innerText = Number(price).toLocaleString() + (isTh ? " บาท" : " ฿");
        document.getElementById('res-months').innerText = months + (isTh ? " เดือน" : " Months");
        document.getElementById('res-savings').innerText = Number(savings).toLocaleString(undefined, {minimumFractionDigits: 2}) + (isTh ? " บาท" : " ฿");
    }

    // --- 4. แก้ไขฟังก์ชัน Save (หัวใจสำคัญ) ---
    function saveAsImage() {
        const element = document.getElementById('result-scene');
        // ซ่อนปุ่ม Save และปุ่ม Back ก่อนถ่ายรูป
        if (btnSave) btnSave.style.visibility = 'hidden';

        const btnBackInScene = document.querySelector('#result-scene .btn-back');
        if (btnBackInScene) btnBackInScene.style.visibility = 'hidden';

        html2canvas(element, {
            backgroundColor: "#FFF9C4",
            scale: 2,
            useCORS: true

        }).then(canvas => {
            const link = document.createElement('a');
            link.download = 'Goalie-Result.png';
            link.href = canvas.toDataURL('image/png');
            link.click();

            // แสดงปุ่ม Save และปุ่ม Back กลับมาเหมือนเดิม
            if (btnSave) btnSave.style.visibility = 'visible';
            if (btnBackInScene) btnBackInScene.style.visibility = 'visible';
        });
    }

    // --- 5. การเรียกใช้งาน (Event Listeners) ---
    if (btnSave) btnSave.addEventListener('click', saveAsImage);
    if (langBtn) langBtn.addEventListener('click', changeLanguage);
    if (btnGo) btnGo.addEventListener('click', () => goToPage('setup-scene'));
    if (btnAuto) btnAuto.addEventListener('click', () => goToPage('auto-scene'));
    if (btnManual) btnManual.addEventListener('click', () => goToPage('manual-scene'));

    if (btnCalcAuto) {
        btnCalcAuto.addEventListener('click', () => {
            if (calculateGoal('auto')) goToPage('calculated-scene');
        });
    }
    if (btnCalcManual) {
        btnCalcManual.addEventListener('click', () => {
            if (calculateGoal('manual')) goToPage('calculated-scene');
        });
    }
    if (btnSeeResults) {
        btnSeeResults.addEventListener('click', () => {
            updateResultPage();
            goToPage('result-scene');
        });
    }

    backButtons.forEach(btn => {
        btn.addEventListener('click', () => goToPage(btn.getAttribute('data-to')));
    });

    // --- 6. เหรียญโปรยและ Dropdown (คงเดิม) ---
    function setupMonthDropdown() {
        const monthSelect = document.getElementById('month-select');
        if (!monthSelect || monthSelect.options.length > 0) return;
        for (let i = 2; i <= 12; i++) {
            let opt = document.createElement('option');
            opt.value = i; opt.text = i;
            monthSelect.appendChild(opt);
        }
    }

    function spawnCoin() {
        const mainContainer = document.querySelector('.mobile-screen');
        if (!mainContainer) return;
        const coinContainer = document.createElement('div');
        coinContainer.className = 'coin-container';
        const randomLeft = Math.random() * 90;
        const fallDuration = 4 + Math.random() * 2;
        const rotateDir = Math.random() > 0.5 ? 720 : -720;
        coinContainer.style.setProperty('--rotate-to', `${rotateDir}deg`);
        coinContainer.style.left = randomLeft + '%';
        coinContainer.style.animation = `falling ${fallDuration}s linear forwards`;
        const img = document.createElement('img');
        img.src = 'capibaracoin.png';
        img.className = 'coin-img';
        coinContainer.appendChild(img);
        mainContainer.appendChild(coinContainer);
        setTimeout(() => coinContainer.remove(), fallDuration * 1000);
    }

    setupMonthDropdown();
    setInterval(spawnCoin, 1000);
});