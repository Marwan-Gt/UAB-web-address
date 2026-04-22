const API_URL = "https://script.google.com/macros/s/AKfycbwhz0Y5QaJVMpfJZ68CNjqsB_fleA4IpEBeqsblrfUQMVSqzFKo5DUg8QJYtxOCAWOIaw/exec";

const loginSection = document.getElementById('loginSection');
const resultsArea = document.getElementById('resultsArea');
const loader = document.getElementById('loader');
const customerInput = document.getElementById('customerCode');
const passwordInput = document.getElementById('password');

// --- وظيفة حماية بادئة الكود ULY- ---
customerInput.addEventListener('input', function() {
    if (!this.value.startsWith('ULY-')) {
        this.value = 'ULY-';
    }
});

customerInput.addEventListener('keydown', function(e) {
    // منع الحذف إذا كان المؤشر عند البادئة
    if (this.selectionStart < 4 && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
    }
});

customerInput.addEventListener('click', function() {
    // وضع المؤشر دائماً بعد البادئة عند الضغط لأول مرة
    if (this.selectionStart < 4) {
        this.setSelectionRange(4, 4);
    }
});

async function fetchShipments() {
    const customerID = customerInput.value.trim();
    const password = passwordInput.value.trim();

    if (customerID === "ULY-" || !password) {
        alert("يرجى إدخال كود الزبون وكلمة السر");
        return;
    }

    loginSection.style.opacity = '0';
    loginSection.style.transform = 'translateY(10px)';
    loginSection.style.transition = 'all 0.4s ease';

    setTimeout(async () => {
        loginSection.style.display = 'none';
        resultsArea.innerHTML = '';
        loader.style.display = 'block';

        try {
            const response = await fetch(`${API_URL}?id=${encodeURIComponent(customerID)}&pw=${encodeURIComponent(password)}`);
            const data = await response.json();
            
            loader.style.display = 'none';

            if (!data || data.length === 0 || data.error) {
                alert("⚠️ بيانات الدخول غير صحيحة أو لا توجد شحنات مرتبطة بهذا الحساب");
                loginSection.style.display = 'block';
                setTimeout(() => { loginSection.style.opacity = '1'; loginSection.style.transform = 'translateY(0)'; }, 10);
                return;
            }

            renderResults(data);
        } catch (error) {
            loader.style.display = 'none';
            loginSection.style.display = 'block';
            loginSection.style.opacity = '1';
            alert("حدث خطأ في الاتصال بالسيرفر، حاول مجدداً");
        }
    }, 400);
}

function renderResults(data) {
    resultsArea.innerHTML = `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 30px;">
            <button onclick="location.reload()" style="
                background-color: #000; 
                color: #fff; 
                border: 2px solid #000; 
                padding: 10px 22px; 
                border-radius: 50px; 
                font-weight: bold; 
                cursor: pointer; 
                display: flex; 
                align-items: center; 
                gap: 10px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.15);
                font-size: 14px;
                transition: all 0.2s ease;
            " onmouseover="this.style.backgroundColor='#333'; this.style.transform='scale(1.05)'" 
               onmouseout="this.style.backgroundColor='#000'; this.style.transform='scale(1)'">
                <span>تسجيل الخروج</span>
                <span style="font-size: 18px;">⬅</span>
            </button>
        </div>
        <h3 style="text-align:center; margin-bottom:25px; color:#333; font-size: 20px;">شحناتك الحالية</h3>
    `;

    data.forEach((item, index) => {
        const card = document.createElement('div');
        let statusColor = '#333'; 
        const statusText = item.status || "";
        if(statusText.includes('الصين')) statusColor = '#f3c301'; 
        if(statusText.includes('طريق')) statusColor = '#d00000'; 
        if(statusText.includes('طرابلس') || statusText.includes('مخزننا')) statusColor = '#0cc215';

        card.style = `
            background:#fff; border-right:6px solid ${statusColor}; padding:22px; border-radius:18px; 
            margin-bottom:20px; box-shadow:0 6px 15px rgba(0,0,0,0.07);
            opacity:0; transform: translateY(15px);
            transition: all 0.4s ease;
            transition-delay: ${index * 0.1}s;
            text-align: right;
        `;

        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
                <span style="font-weight:bold; color:#444; font-size:16px;"> 📍 <span style="margin-right:10px;">${item.country || 'شحنة دولية'}</span></span> 
                <span style="background:${statusColor}; color:#fff; padding:6px 14px; border-radius:12px; font-size:12px; font-weight:bold; letter-spacing:0.5px;">${statusText}</span>
            </div>

            <div style="border-top: 1px solid #f0f0f0; padding-top:18px; line-height: 1.5;">
                
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:16px; font-weight:bold; color:#000; margin-bottom: 12px; padding-left: 15%;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span>📦</span> <span> شحنة رقم :</span>
                    </div>
                    <span style="color:#333;">${item.shipId}</span>
                </div>
                
                <div style="margin-top:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:15px; color:#555; margin-bottom: 10px; padding-left: 20%;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span>⚖️</span> <span>الوزن:</span>
                        </div>
                        <b style="color:#000;">${item.weight.toString().replace(/\s/g, '')}</b>
                    </div>

                    <div style="font-size:12px; color:#666; margin-top: 15px; display: flex; align-items: center; gap: 8px; border-top: 1px dashed #eee; padding-top: 10px;">
                        <span></span> <span style="font-weight: bold;"> نوع الشحن :</span> <span style="font-weight: bold; color: #333;">${item.update || 'لا يوجد'}</span>
                    </div>
                </div>
            </div>
        `;
        resultsArea.appendChild(card);
        setTimeout(() => { 
            card.style.opacity = "1"; 
            card.style.transform = "translateY(0)"; 
        }, 50);
    });
}

document.getElementById('loginBtn').onclick = fetchShipments;

[customerInput, passwordInput].forEach(input => {
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') fetchShipments();
    });
});