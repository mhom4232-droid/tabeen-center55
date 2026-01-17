/**
 * 🛠️ إعدادات النظام
 * ضع رابط نشر تطبيق Google Apps Script هنا
 */
const CONFIG = {
    SCRIPT_URL: 'https://script.google.com/macros/s/AKfycby9TJ1YcsrhZm5O3TWP41B49KP2rR-2BBP2g8lzULTQvgTacOEIPk-1_GGTliBKUxNrOw/exec', // 👈 ضع الرابط هنا
    ADMIN_PASS: 'Admin2026',
    TEACHER_PASS: '2026'
};

/**
 * 📱 مدير التطبيق (Routing & UI)
 */
const app = {
    init: () => {
        // إخفاء اللودر بعد التحميل
        setTimeout(() => document.getElementById('globalLoader').style.display = 'none', 1000);
        
        // استعادة الوضع الليلي
        if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-theme');
        
        // تفعيل التنقل
        app.setupNav();
    },

    router: (pageId) => {
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
            p.classList.remove('animate-fade-up');
        });
        
        const target = document.getElementById(pageId);
        target.classList.add('active');
        setTimeout(() => target.classList.add('animate-fade-up'), 10);
        
        // تحديث القائمة السفلية
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        // (يمكن إضافة منطق لتفعيل الأيقونة المناسبة هنا)
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    setupNav: () => {
        // أي منطق إضافي للقوائم
    },

    showLoading: (show = true) => {
        const loader = document.getElementById('globalLoader');
        loader.style.display = show ? 'flex' : 'none';
        loader.style.opacity = show ? '0.8' : '0';
    },

    toast: (icon, title) => {
        Swal.fire({
            icon: icon,
            title: title,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
};

/**
 * 🎓 نظام الطلاب
 */
const studentSystem = {
    fetchData: async () => {
        const id = document.getElementById('studentID').value;
        if (!id) return app.toast('warning', 'يرجى كتابة رقم الهوية');

        app.showLoading(true);

        try {
            const response = await fetch(`${CONFIG.SCRIPT_URL}?action=getStudent&id=${id}`);
            const data = await response.json();

            if (data.found) {
                // تعبئة البيانات
                document.getElementById('stdName').innerText = data.name;
                document.getElementById('stdRing').innerText = `حلقة: ${data.teacher}`;
                document.getElementById('stdParts').innerText = data.parts;
                document.getElementById('stdLastUpdate').innerText = new Date().toLocaleDateString('ar-EG');
                
                // رسم الخريطة
                studentSystem.renderMap(data.parts);

                // التحويل للصفحة
                document.getElementById('loginView').classList.add('hidden');
                document.getElementById('profileView').classList.remove('hidden');
                app.toast('success', `أهلاً بك يا ${data.name.split(' ')[0]}`);
            } else {
                app.toast('error', 'الرقم غير مسجل، راجع المحفظ');
            }
        } catch (error) {
            app.toast('error', 'خطأ في الاتصال بالسيرفر');
        } finally {
            app.showLoading(false);
        }
    },

    renderMap: (parts) => {
        const container = document.getElementById('journeyMap');
        container.innerHTML = '';
        for (let i = 1; i <= 30; i++) {
            const dot = document.createElement('div');
            const isActive = i <= parts;
            dot.className = `w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-500 ${isActive ? 'bg-amber-500 text-white scale-110 shadow-lg' : 'bg-gray-100 text-gray-400'}`;
            dot.innerText = i;
            container.appendChild(dot);
        }
    },

    share: () => {
        const name = document.getElementById('stdName').innerText;
        const parts = document.getElementById('stdParts').innerText;
        const text = `🎉 بفضل الله، أتم ابني *${name}* حفظ *${parts}* أجزاء في صرح التابعين. نسأل الله له التمام والقبول.`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
};

/**
 * 👨‍🏫 نظام المعلمين والإدارة
 */
const teacherSystem = {
    initChart: () => {
        const ctx = document.getElementById('statsChart').getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['ممتاز', 'جيد جداً', 'يحتاج متابعة'],
                datasets: [{
                    data: [30, 15, 5], // أرقام افتراضية، يمكن ربطها بالقاعدة لاحقاً
                    backgroundColor: ['#10b981', '#3b82f6', '#ef4444']
                }]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
    },

    update: async () => {
        const id = document.getElementById('tID').value;
        const parts = document.getElementById('tParts').value;
        const today = document.getElementById('tToday').value;

        if (!id || !parts) return app.toast('warning', 'البيانات ناقصة');

        const confirm = await Swal.fire({
            title: 'تأكيد التحديث؟',
            text: `سيتم تحديث الطالب رقم ${id} إلى ${parts} أجزاء`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'نعم، اعتمد',
            cancelButtonText: 'إلغاء'
        });

        if (confirm.isConfirmed) {
            app.showLoading(true);
            try {
                await fetch(CONFIG.SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify({ action: 'updateScore', id, parts, today })
                });
                app.toast('success', 'تم الحفظ في السجلات');
                document.getElementById('tID').value = '';
                document.getElementById('tParts').value = '';
            } catch (e) {
                app.toast('error', 'فشل التحديث');
            } finally {
                app.showLoading(false);
            }
        }
    }
};

/**
 * 🔐 نظام الحماية والمصادقة
 */
const authSystem = {
    login: () => {
        const pass = document.getElementById('sysPassword').value;
        if (pass === CONFIG.ADMIN_PASS || pass === CONFIG.TEACHER_PASS) {
            app.router('teacherDashboard');
            teacherSystem.initChart();
            app.toast('success', 'تم الدخول بنجاح');
        } else {
            app.toast('error', 'كلمة المرور خاطئة');
        }
    },
    logout: () => {
        window.location.reload();
    }
};

/**
 * 📝 نظام التسجيل
 */
const registrationSystem = {
    submit: async () => {
        const name = document.getElementById('regName').value;
        const phone = document.getElementById('regPhone').value;
        const mosque = document.getElementById('regMosque').value;

        if (!name || !phone || !mosque) return app.toast('warning', 'جميع الحقول مطلوبة');

        app.showLoading(true);
        try {
            await fetch(CONFIG.SCRIPT_URL, {
                method: 'POST',
                body: JSON.stringify({ action: 'register', name, phone, mosque })
            });
            Swal.fire('تم الإرسال', 'سنتواصل معك قريباً لتاكيد التسجيل', 'success');
            app.router('home');
        } catch (e) {
            app.toast('error', 'حدث خطأ');
        } finally {
            app.showLoading(false);
        }
    }
};

/**
 * 🌙 التحكم بالثيم
 */
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeIcon').className = isDark ? 'fas fa-sun text-xl' : 'fas fa-moon text-xl';
}

// بدء التشغيل
document.addEventListener('DOMContentLoaded', app.init);