// Mobile Loader - Safe version
(function() {
    'use strict';
    
    console.log('[MOBILE LOADER] Starting...');
    
    var hideLoaders = function() {
        try {
            var ls = document.getElementById('loading-screen');
            var ml = document.getElementById('mobile-loader');
            
            if (ls) {
                ls.style.display = 'none';
                ls.classList.add('hidden');
            }
            if (ml) {
                ml.style.display = 'none';
            }
            console.log('[MOBILE LOADER] Loaders hidden');
        } catch (e) {
            console.error('[MOBILE LOADER] Error:', e);
        }
    };
    
    // Hide after page loads
    if (document.readyState === 'complete') {
        setTimeout(hideLoaders, 2000);
    } else {
        window.addEventListener('load', function() {
            setTimeout(hideLoaders, 2000);
        });
    }
    
    // Absolute fallback - hide after 5 seconds
    setTimeout(hideLoaders, 5000);
    
    // Emergency - hide on any click/touch
    document.addEventListener('click', hideLoaders, {once: true});
    document.addEventListener('touchstart', hideLoaders, {once: true});
    
})();
