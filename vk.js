(function () {
    'use strict';

    var SERVER_URL = 'https://vk-lampa.onrender.com';

    function openVkInput() {
        Lampa.Input.edit({
            title: 'Ссылка на видео VK',
            value: '',
            free: true,
            nosave: true
        }, function (vk_url) {
            if (!vk_url) return;
            Lampa.Noty.show('Загружаем поток с VK...');
            var network = new Lampa.Reguest();
            network.silent(SERVER_URL + '/?url=' + encodeURIComponent(vk_url), function (data) {
                if (data && data.url) {
                    Lampa.Player.play({
                        url: data.url,
                        title: data.title || 'VK Видео'
                    });
                } else {
                    Lampa.Noty.show((data && data.error) ? data.error : 'Не удалось получить ссылку');
                }
            }, function () {
                Lampa.Noty.show('Ошибка подключения к серверу Render');
            });
        });
    }

    function addFloatingButton() {
        if (document.getElementById('vk-floating-btn')) return;

        var btn = document.createElement('div');
        btn.id = 'vk-floating-btn';
        btn.innerText = 'VK';
        btn.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:99999;background:#0077ff;color:#fff;font-weight:700;font-size:14px;padding:10px 14px;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,0.45);cursor:pointer;user-select:none;';

        btn.addEventListener('click', function () {
            openVkInput();
        });

        document.body.appendChild(btn);
        Lampa.Noty.show('Плагин VK загружен');
    }

    function startPlugin() {
        if (window.plugin_vk_ready) return;
        window.plugin_vk_ready = true;
        addFloatingButton();
    }

    if (window.appready) startPlugin();
    else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type == 'ready') startPlugin();
        });
        setTimeout(startPlugin, 3000);
    }
})();
