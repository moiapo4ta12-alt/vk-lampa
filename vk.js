(function () {
    'use strict';

    var SERVER_URL = 'https://vk-lampa.onrender.com';

    function startPlugin() {
        window.plugin_vk_ready = true;

        Lampa.Listener.follow('full', function (e) {
            if (e.type == 'complite') {
                var render = e.object.activity.render();
                var btn = $('<div class="full-start__button selector view--vk">' +
                    '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">' +
                    '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>' +
                    '</svg>' +
                    '<span>VK Видео</span>' +
                    '</div>');

                btn.on('hover:enter', function () {
                    var title = e.data.movie.title || e.data.movie.name || '';
                    Lampa.Input.edit({
                        title: 'Вставьте ссылку на видео из VK',
                        value: '',
                        free: true,
                        nosave: true
                    }, function (vk_url) {
                        if (!vk_url) return;
                        Lampa.Noty.show('Загружаем поток с VK (первый запуск может занять до минуты)...');

                        var network = new Lampa.Reguest();
                        network.silent(SERVER_URL + '/?url=' + encodeURIComponent(vk_url), function (data) {
                            if (data && data.url) {
                                Lampa.Player.play({
                                    url: data.url,
                                    title: data.title || title || 'VK Видео'
                                });
                            } else {
                                Lampa.Noty.show(data.error || 'Не удалось получить ссылку');
                            }
                        }, function () {
                            Lampa.Noty.show('Ошибка подключения к серверу Render');
                        });
                    });
                });

                render.find('.full-start__buttons').append(btn);
            }
        });
    }

    if (!window.plugin_vk_ready) {
        if (window.appready) startPlugin();
        else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type == 'ready') startPlugin();
            });
        }
    }
})();
