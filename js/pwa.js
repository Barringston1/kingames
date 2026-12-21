/* Çevrimdışı çalışma + ana ekrana eklenebilir uygulama (yalnızca http/https üzerinde) */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}
