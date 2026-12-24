(function () {
    'use strict';

    var SERVER_URL = 'https://vk-lampa.onrender.com';

    function openVkInput(title) {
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
                        title: data.title || title || 'VK Видео'
                    });
                } else {
                    Lampa.Noty.show((data && data.error) ? data.error : 'Не удалось получить ссылку');
                }
            }, function () {
                Lampa.Noty.show('Ошибка подключения к серверу Render');
            });
        });
    }

    function startPlugin() {
        window.plugin_vk_ready = true;

        // 1. Добавляем кнопку прямо на карточку (для ТВ-темы и десктопа)
        Lampa.Listener.follow('full', function (e) {
            if (e.type == 'complite') {
                var render = e.object.activity.render();
                if (render.find('.view--vk').length) return;

                var title = (e.data && e.data.movie) ? (e.data.movie.title || e.data.movie.name || '') : '';
                var btn = $('<div class="full-start__button selector view--vk"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg><span>VK Видео</span></div>');

                btn.on('hover:enter click', function () {
                    openVkInput(title);
                });

                var container = render.find('.full-start-new__buttons, .full-start__buttons').first();
                if (container.length) container.append(btn);
            }
        });

        // 2. Регистрируем пункт в меню «Источник» (для мобильного интерфейса)
        Lampa.Component.add('vk_video', function (object) {
            this.create = function () {
                var title = (object.movie) ? (object.movie.title || object.movie.name || '') : '';
                openVkInput(title);
            };
            this.start = function () {
                Lampa.Activity.backward();
            };
            this.render = function () {
                return $('<div></div>');
            };
            this.destroy = function () {};
        });

        Lampa.Listener.follow('full', function (e) {
            if (e.type == 'complite') {
                var buttons = e.object.activity.render().find('.button--play');
                if (buttons.length && !e.object.activity.render().find('.vk-source-hook').length) {
                    buttons.addClass('vk-source-hook');
                }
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
