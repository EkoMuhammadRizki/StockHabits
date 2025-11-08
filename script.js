document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // A. DOM SELECTION (Pemilihan Elemen)
    // =========================================================
    const newsListContainer = document.querySelector('.news-grid');         // DOM SELECTION: querySelector
    const marketData = document.getElementById('market-data');             // DOM SELECTION: getElementById
    const addNewsButton = document.getElementById('add-news-btn');         // DOM SELECTION
    const addTrendingButton = document.getElementById('add-trending-btn'); // DOM SELECTION
    const trendingContainer = document.getElementById('trending-articles-container'); // DOM SELECTION
    const premiumLink = document.getElementById('link-premium');           // DOM SELECTION
    const footerLink = document.getElementById('footer-link');             // DOM SELECTION
    
    // DOM TRAVERSAL (pada saat Selection): Menggunakan elemen yang diseleksi untuk mencari ancestor
    const footer = footerLink ? footerLink.closest('footer') : null;       // DOM TRAVERSAL: closest('footer')

    const navToggle = document.getElementById('nav-toggle');               // DOM SELECTION
    const navMenu = document.getElementById('main-nav-menu');              // DOM SELECTION
    
    // Counter untuk ID unik (bukan DOM)
    let newsArticleCounter = 4; 
    let trendingArticleCounter = 3; 
    
    // DOM SELECTION KHUSUS UNTUK FORM KONTAK & NOTIFIKASI KUSTOM
    const contactForm = document.getElementById('contact-form');           // DOM SELECTION
    const customNotification = document.getElementById('custom-notification'); // DOM SELECTION
    const closeNotificationBtn = document.getElementById('close-notification-btn'); // DOM SELECTION

    // =========================================================
    // 0. LOGIKA PERSISTENSI LOCALSTORAGE (UTILITY)
    // =========================================================

    const STORAGE_KEY = 'stockHabitsNewsData';
    const TRENDING_STORAGE_KEY = 'stockHabitsTrendingData'; 
    
    // Fungsi Persistensi (getNewsData, saveNewsData, getTrendingData, saveTrendingData)
    const getNewsData = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        try { return data ? JSON.parse(data) : []; } catch (e) { console.error("Error parsing news data from localStorage:", e); return []; }
    };
    const saveNewsData = (data) => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); };
    const getTrendingData = () => {
        const data = localStorage.getItem(TRENDING_STORAGE_KEY);
        try { return data ? JSON.parse(data) : []; } catch (e) { console.error("Error parsing trending data from localStorage:", e); return []; }
    };
    const saveTrendingData = (data) => { localStorage.setItem(TRENDING_STORAGE_KEY, JSON.stringify(data)); };

    // =========================================================
    // B. DOM MANIPULATION: CREATION, RENDERING, MODIFICATION
    // =========================================================

    // Fungsi untuk membuat elemen HTML Berita Utama
    const createNewsArticleElement = (newsItem) => {
        const newArticle = document.createElement('article'); // DOM MANIPULATION: createElement

        // Perbaikan Masalah 3: Fallback untuk mencegah "undefined"
        // Menggunakan data dari newsItem, yang kini sudah diperbarui saat edit
        const title = newsItem.title || 'Judul Kosong (Klik Edit)';
        const summary = newsItem.summary || 'Ringkasan Kosong (Klik Edit)';
        
        const isNew = newsItem.id && newsItem.id.toString().includes('new');
        newArticle.classList.add(
            'bg-gray-800', 'p-5', 'rounded-xl', 'shadow-xl', 'border-l-4', 'flex-1',
            'basis-full', 'sm:basis-[calc(50%-12px)]', 'min-w-[300px]',
            'hover:shadow-cyan-500/50', 'transition', 'duration-300',
            'news-card', 
            isNew ? 'highlight' : 'border-neon-accent'
        );
        newArticle.dataset.id = newsItem.id; 
        
        // DOM MANIPULATION: innerHTML
        newArticle.innerHTML = `
            <h3 class="news-title editable-border text-2xl font-semibold mb-3 text-white">${title}</h3>
            <p class="news-summary editable-border text-gray-400">${summary}</p>
            <div class="mt-4 flex space-x-3">
                <button class="edit-btn text-yellow-400 hover:text-white font-medium transition">Edit</button>
                <button class="remove-btn bg-red-600 hover:bg-red-700 text-white font-medium py-1 px-3 rounded-md transition cursor-pointer">Hapus Berita</button>
            </div>
        `;
        
        if (isNew) {
            setTimeout(() => {
                newArticle.classList.remove('highlight');      // DOM MANIPULATION
                newArticle.classList.add('border-neon-accent'); // DOM MANIPULATION
            }, 1000);
        }
        return newArticle;
    };

    // Fungsi untuk me-render semua data berita
    const renderNewsGrid = (newsData) => {
        if (newsListContainer) {
            newsListContainer.innerHTML = ''; // DOM MANIPULATION: Mengosongkan konten
            newsData.forEach((item) => {
                const element = createNewsArticleElement(item);
                newsListContainer.appendChild(element); // DOM MANIPULATION: appendChild
            });
        }
    };

    // Fungsi untuk mengambil data awal dari HTML (News Grid)
    const getInitialHtmlData = () => {
        const initialData = [];
        // DOM SELECTION: querySelectorAll
        document.querySelectorAll('.news-grid .news-card').forEach((card, index) => {
            initialData.push({
                id: `static-${index + 1}`,
                title: card.querySelector('.news-title').textContent.trim(), // DOM TRAVERSAL
                summary: card.querySelector('.news-summary').textContent.trim() // DOM TRAVERSAL
            });
            card.remove(); // DOM MANIPULATION: Menghapus elemen STATIS (Solusi Masalah 2)
        });
        return initialData;
    };

    // Fungsi untuk membuat elemen Trending Article
    const createTrendingArticleElement = (item) => { 
        const newItem = document.createElement('div'); // DOM MANIPULATION: createElement
        
        // Perbaikan Masalah 3: Fallback untuk mencegah "undefined"
        // Menggunakan data dari item, yang kini sudah diperbarui saat edit
        const title = item.title || 'Judul Kosong (Klik Edit)';
        const category = item.category || 'Kategori Kosong';

        const isNew = item.id && item.id.toString().includes('new');
        
        newItem.classList.add('trending-item', 'flex', 'items-start', 'space-x-3', 'bg-gray-800', 'p-3', 'rounded-lg', 'border', 'border-transparent', isNew ? 'highlight' : 'transition', 'duration-300');
        newItem.dataset.id = item.id;

        // DOM MANIPULATION: innerHTML
        newItem.innerHTML = `
            <img src="${item.logo}" alt="Logo" class="w-12 h-12 rounded-full object-cover border border-cyan-500 p-[1px] trending-logo">
            <div class="flex-1">
                <p class="trending-category editable-border text-sm text-gray-400">${category}</p>
                <a href="#" class="trending-title editable-border text-white hover:text-neon-accent font-medium leading-snug transition duration-300">
                    ${title}
                </a>
                <div class="trending-controls mt-2 flex space-x-2">
                    <button class="edit-trending-btn text-yellow-400 hover:text-white font-medium text-sm transition">Edit</button>
                    <button class="remove-trending-btn bg-red-600 hover:bg-red-700 text-white font-medium text-xs py-0.5 px-2 rounded-md transition cursor-pointer">Hapus</button>
                </div>
            </div>
        `;
        
        if (isNew) {
            setTimeout(() => { newItem.classList.remove('highlight'); }, 1000); // DOM MANIPULATION
        }
        return newItem; 
    };

    // Fungsi untuk me-render semua data trending
    const renderTrendingArticles = (data) => {
        if (trendingContainer) {
            trendingContainer.innerHTML = ''; // DOM MANIPULATION: Mengosongkan konten
            data.forEach((item) => {
                const element = createTrendingArticleElement(item);
                trendingContainer.appendChild(element); // DOM MANIPULATION: appendChild
            });
        }
    };
    
    // Fungsi untuk mengambil data awal dari HTML (Trending)
    const getInitialTrendingHtmlData = () => {
        const initialData = [];
        document.querySelectorAll('#trending-articles-container .trending-item').forEach((item, index) => {
            initialData.push({
                id: `trending-static-${index + 1}`,
                title: item.querySelector('.trending-title').textContent.trim(), // DOM TRAVERSAL
                category: item.querySelector('.trending-category').textContent.trim(), // DOM TRAVERSAL
                logo: item.querySelector('.trending-logo').getAttribute('src') || 'image/new-logo.png' // DOM TRAVERSAL
            });
            item.remove(); // DOM MANIPULATION: Menghapus elemen STATIS (Solusi Masalah 2)
        });
        return initialData;
    };


    // --- INISIALISASI DATA PERSISTEN ---
    // Jika localStorage kosong, ambil data dari HTML, dan HAPUS elemen HTML-nya.
    let newsDataArray = getNewsData();
    if (newsDataArray.length === 0) {
        newsDataArray = getInitialHtmlData();
        if (newsDataArray.length > 0) { saveNewsData(newsDataArray); }
    }
    renderNewsGrid(newsDataArray);
    
    let trendingDataArray = getTrendingData();
    if (trendingDataArray.length === 0) {
        trendingDataArray = getInitialTrendingHtmlData();
        if (trendingDataArray.length > 0) { saveTrendingData(trendingDataArray); }
    }
    renderTrendingArticles(trendingDataArray);


    // =========================================================
    // C. DOM MANIPULATION: MODIFIKASI KONTEN (Market Data) & UTILITY
    // =========================================================

    // Mengganti konten placeholder data pasar dengan data 'real-time'
    if (marketData) {
        marketData.innerHTML = `
            <h3 class="text-xl font-bold mb-3 text-neon-accent">Data Pasar Real-Time</h3>
            <div class="flex justify-between items-center py-1 border-b border-gray-700">
                <strong>BBCA:</strong> <span class="text-green-400 font-bold">+2.5%</span> 
                <span class="text-gray-400">(8,500)</span>
            </div>
            <div class="flex justify-between items-center py-1 border-b border-gray-700">
                <strong>TLKM:</strong> <span class="text-red-500 font-bold">-0.8%</span> 
                <span class="text-gray-400">(3,850)</span>
            </div>
            <div class="flex justify-between items-center py-1">
                <strong>ADRO:</strong> <span class="text-green-400 font-bold">+1.2%</span> 
                <span class="text-gray-400">(2,800)</span>
            </div>
            <p class="mt-4 text-xs text-gray-500">Data diperbarui otomatis setiap 5 detik.</p>
        `; // DOM MANIPULATION: innerHTML
    }

    // Fungsi untuk menghapus elemen (Utilitas Hapus)
    const removeElement = (event, selector) => {
        event.stopPropagation(); // DOM EVENT BUBBLING: Menghentikan perambatan event
        const isConfirmed = confirm('Apakah anda yakin ingin menghapus item ini?');

        if (isConfirmed) {
            const elementToRemove = event.target.closest(selector); // DOM TRAVERSAL: Mencari ancestor terdekat
            
            if (elementToRemove) {
                // LOGIKA PENTING: Hapus dari localStorage jika ini News Card
                if (selector === '.news-card') {
                     const itemId = elementToRemove.dataset.id;
                     newsDataArray = newsDataArray.filter(item => item.id !== itemId);
                     saveNewsData(newsDataArray);
                }
                // Hapus dari localStorage jika ini Trending Article
                else if (selector === '.trending-item') {
                     const itemId = elementToRemove.dataset.id;
                     trendingDataArray = trendingDataArray.filter(item => item.id !== itemId);
                     saveTrendingData(trendingDataArray);
                }
                
                elementToRemove.remove(); // DOM MANIPULATION: Menghapus elemen
            }
        }
    };
    
    // Logika Tambah Berita Utama
    const addNewArticle = () => {
        newsArticleCounter++;
        const newArticleData = { 
             id: `new-${Date.now()}`,
             title: `Berita Baru #${newsArticleCounter} (Judul Default)`, // Default value
             summary: "Pesan: Ini adalah ringkasan yang dapat Anda edit." // Default value
        }; 
        // Tambahkan ke awal array agar muncul di atas
        newsDataArray.unshift(newArticleData);
        saveNewsData(newsDataArray);
        renderNewsGrid(newsDataArray);
        
        const firstCard = newsListContainer.querySelector('.news-card'); // DOM SELECTION
        if(firstCard) {
            firstCard.scrollIntoView({ behavior: 'smooth' }); // DOM MANIPULATION
            firstCard.querySelector('.edit-btn').click(); // DOM TRAVERSAL & DOM EVENTS (Simulasi klik)
        }
    };

    // =========================================================
    // D. DOM EVENTS: ADDING LISTENERS
    // =========================================================

    // FUNGSI NAVIGASI RESPONSIVE
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => { // DOM EVENTS: click listener
            navMenu.classList.toggle('hidden');      // DOM MANIPULATION
        });
    }

    if (addNewsButton) {
        addNewsButton.addEventListener('click', addNewArticle); // DOM EVENTS
    }
    
    // Logika Tambah Trending Articles
    const addNewTrendingArticle = () => {

        
        trendingArticleCounter++;
        const newArticleData = { 
            id: `trending-new-${Date.now()}`, 
            title: `Artikel Trending Baru #${trendingArticleCounter} (Klik Edit!)`, // Default value
            category: "Kategori Baru", // Default value
            logo: "image/new-logo.png"
        }; 
        // Tambahkan ke awal array agar muncul di atas
        trendingDataArray.unshift(newArticleData);
        saveTrendingData(trendingDataArray);
        renderTrendingArticles(trendingDataArray);

        const firstItem = trendingContainer.querySelector('.trending-item'); // DOM SELECTION
        if(firstItem) {
            firstItem.scrollIntoView({ behavior: 'smooth' }); // DOM MANIPULATION
            firstItem.querySelector('.edit-trending-btn').click(); // DOM TRAVERSAL & DOM EVENTS (Simulasi klik)
        }
    }
    if (addTrendingButton) {
        addTrendingButton.addEventListener('click', addNewTrendingArticle); // DOM EVENTS
    }

    // =========================================================
    // E. DOM EVENTS: DELEGATION, TRAVERSAL, MANIPULATION (Edit Inline)
    // =========================================================

    // --- DELEGATION UNTUK BERITA UTAMA ---
    if (newsListContainer) {
        newsListContainer.addEventListener('click', (event) => { // DOM EVENTS: Event Delegation
            const target = event.target;
            const articleCard = target.closest('.news-card');      // DOM TRAVERSAL: closest()

            if (!articleCard) return;

            // Logika EDIT/SIMPAN Berita Utama
            if (target.classList.contains('edit-btn')) {
                const titleElement = articleCard.querySelector('.news-title');      // DOM TRAVERSAL: querySelector
                const summaryElement = articleCard.querySelector('.news-summary'); // DOM TRAVERSAL: querySelector
                const itemId = articleCard.dataset.id;
                
                if (!articleCard.classList.contains('editing')) {
                    // Masuk Mode EDIT
                    articleCard.classList.add('editing');                                     // DOM MANIPULATION
                    target.textContent = 'Simpan';                                            // DOM MANIPULATION: textContent
                    target.classList.replace('text-yellow-400', 'text-green-400');            // DOM MANIPULATION: Ganti warna tombol
                    titleElement.setAttribute('contenteditable', 'true');                     // DOM MANIPULATION: setAttribute
                    summaryElement.setAttribute('contenteditable', 'true');                   // DOM MANIPULATION: setAttribute
                    titleElement.focus();
                } else {
                    // Keluar Mode EDIT (SIMPAN)
                    const newTitle = titleElement.textContent.trim();
                    const newSummary = summaryElement.textContent.trim();

                    // TEMUAN PENTING: Perbarui data di array sebelum disimpan!
                    const itemIndex = newsDataArray.findIndex(item => item.id === itemId);
                    if (itemIndex > -1) {
                        newsDataArray[itemIndex].title = newTitle;
                        newsDataArray[itemIndex].summary = newSummary;
                        saveNewsData(newsDataArray); // Simpan perubahan ke localStorage
                    }

                    articleCard.classList.remove('editing');                                  // DOM MANIPULATION
                    target.textContent = 'Edit';                                              // DOM MANIPULATION
                    target.classList.replace('text-green-400', 'text-yellow-400');            // DOM MANIPULATION
                    titleElement.removeAttribute('contenteditable');                          // DOM MANIPULATION: removeAttribute
                    summaryElement.removeAttribute('contenteditable');                        // DOM MANIPULATION: removeAttribute
                }
            }

            // Logika HAPUS Berita Utama
            if (target.classList.contains('remove-btn') || target.classList.contains('remove-news-btn')) {
                removeElement(event, '.news-card'); // DOM TRAVERSAL & DOM EVENT BUBBLING (di dalam removeElement)
            }
        });
    }
    
    // --- DELEGATION UNTUK TRENDING ARTICLES ---
    if (trendingContainer) {
        trendingContainer.addEventListener('click', (event) => { // DOM EVENTS: Event Delegation
            const target = event.target;
            const trendingItem = target.closest('.trending-item'); // DOM TRAVERSAL

            if (!trendingItem) return;

            // Logika EDIT/SIMPAN Trending Article
            if (target.classList.contains('edit-trending-btn')) {
                const categoryElement = trendingItem.querySelector('.trending-category'); // DOM TRAVERSAL
                const titleElement = trendingItem.querySelector('.trending-title');       // DOM TRAVERSAL
                const itemId = trendingItem.dataset.id;

                if (!trendingItem.classList.contains('editing')) {
                    // Masuk Mode EDIT (DOM MANIPULATION)
                    trendingItem.classList.add('editing', 'border-orange-500');
                    target.textContent = 'Simpan';
                    target.classList.replace('text-yellow-400', 'text-green-400');
                    categoryElement.setAttribute('contenteditable', 'true');
                    titleElement.setAttribute('contenteditable', 'true');
                    categoryElement.focus();
                } else {
                    // Keluar Mode EDIT (SIMPAN) (DOM MANIPULATION)
                    const newCategory = categoryElement.textContent.trim();
                    const newTitle = titleElement.textContent.trim();
                    
                    // TEMUAN PENTING: Perbarui data di array sebelum disimpan!
                    const itemIndex = trendingDataArray.findIndex(item => item.id === itemId);
                    if (itemIndex > -1) {
                        trendingDataArray[itemIndex].title = newTitle;
                        trendingDataArray[itemIndex].category = newCategory;
                        saveTrendingData(trendingDataArray); // Simpan perubahan ke localStorage
                    }

                    trendingItem.classList.remove('editing', 'border-orange-500');
                    target.textContent = 'Edit';
                    target.classList.replace('text-green-400', 'text-yellow-400');
                    categoryElement.removeAttribute('contenteditable');
                    titleElement.removeAttribute('contenteditable');
                }
            }
            
            // Logika HAPUS Trending Article
            if (target.classList.contains('remove-trending-btn')) {
                removeElement(event, '.trending-item'); // DOM TRAVERSAL & DOM EVENT BUBBLING
            }
        });
    }

    // =========================================================
    // F. DOM PREVENT DEFAULT & FOOTER EVENTS
    // =========================================================

    if (premiumLink) {
        premiumLink.addEventListener('click', (event) => { // DOM EVENTS
            event.preventDefault(); // DOM PREVENT DEFAULT: Mencegah navigasi link
            alert('Fitur Premium Akan Datang! Terima kasih atas ketertarikan Anda.');
            
            premiumLink.textContent = 'Premium (Daftar Sekarang!)'; // DOM MANIPULATION
            premiumLink.classList.remove('text-neon-accent');      // DOM MANIPULATION
            premiumLink.classList.add('text-yellow-400');          // DOM MANIPULATION
        });
    }

    if (footer) {
        footer.addEventListener('mouseover', () => { // DOM EVENTS
            footer.classList.add('bg-gray-700');   // DOM MANIPULATION
            footer.classList.remove('bg-gray-800');
        });

        footer.addEventListener('mouseout', () => { // DOM EVENTS
            footer.classList.remove('bg-gray-700'); // DOM MANIPULATION
            footer.classList.add('bg-gray-800');
        });
    }

    
    // =========================================================
    // G. LOGIKA NOTIFIKASI KUSTOM DAN FORM KONTAK
    // =========================================================

    const showNotification = () => { 
        if (customNotification) {
            customNotification.classList.remove('hidden'); // DOM MANIPULATION
            setTimeout(() => { customNotification.classList.remove('opacity-0'); }, 10); // DOM MANIPULATION
        }
    };
    const hideNotification = () => { 
        if (customNotification) {
            customNotification.classList.add('opacity-0'); // DOM MANIPULATION
            setTimeout(() => { customNotification.classList.add('hidden'); }, 300); // DOM MANIPULATION
        }
    };

    if (closeNotificationBtn) {
        closeNotificationBtn.addEventListener('click', hideNotification); // DOM EVENTS
    }
    
    if (customNotification) {
        customNotification.addEventListener('click', (event) => { // DOM EVENTS
            if (event.target.id === 'custom-notification') {
                // DOM EVENT BUBBLING: Memanfaatkan klik pada elemen parent untuk menutup modal
                hideNotification();
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => { // DOM EVENTS
            event.preventDefault(); // DOM PREVENT DEFAULT: Mencegah form submit dan reload
            
            // DOM SELECTION: Mengambil nilai input
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const subject = document.getElementById('subject').value;
            const message = document.getElementById('message').value;

            // ... (Logika console.log untuk debugging)
            const formData = { nama: name, email: email, subjek: subject, pesan: message };
            console.log('Data Formulir (Object):', formData);

            showNotification(); // DOM MANIPULATION
            contactForm.reset(); // DOM MANIPULATION: Mereset form
        });
    }
});