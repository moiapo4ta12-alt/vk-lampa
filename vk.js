(function () {
    'use strict';

    var SERVER_URL = 'https://vk-lampa.onrender.com';

    function playStream(videoUrl, fallbackTitle) {
        Lampa.Noty.show('Получаем поток...');
        var network = new Lampa.Reguest();
        network.silent(SERVER_URL + '/?url=' + encodeURIComponent(videoUrl), function (data) {
            if (data && data.url) {
                Lampa.Player.play({
                    url: data.url,
                    title: data.title || fallbackTitle || 'Видео'
                });
            } else {
                Lampa.Noty.show((data && data.error) ? data.error : 'Не удалось получить ссылку');
            }
        }, function () {
            Lampa.Noty.show('Ошибка подключения к серверу Render');
        });
    }

    function searchByTitle(query) {
        if (!query) {
            openManualInput();
            return;
        }
        Lampa.Noty.show('Ищем: ' + query + '...');
        var network = new Lampa.Reguest();
        network.silent(SERVER_URL + '/search?q=' + encodeURIComponent(query), function (data) {
            var list = (data && data.results) ? data.results : [];
            if (!list.length) {
                Lampa.Noty.show('Ничего не найдено, вставьте ссылку вручную');
                openManualInput();
                return;
            }

            var items = list.map(function (item) {
                var mins = item.duration ? Math.round(item.duration / 60) + ' мин' : '';
                return {
                    title: item.title,
                    subtitle: mins,
                    url: item.url
                };
            });

            items.push({
                title: 'Вставить ссылку VK вручную...',
                manual: true
            });

            Lampa.Select.show({
                title: 'Результаты: ' + query,
                items: items,
                onSelect: function (selected) {
                    if (selected.manual) {
                        openManualInput();
                    } else {
                        playStream(selected.url, selected.title);
                    }
                },
                onBack: function () {
                    Lampa.Controller.toggle('content');
                }
            });
        }, function () {
            Lampa.Noty.show('Ошибка поиска на сервере Render');
        });
    }

    function openManualInput() {
        Lampa.Input.edit({
            title: 'Ссылка на видео VK или название',
            value: '',
            free: true,
            nosave: true
        }, function (text) {
            if (!text) return;
            text = text.trim();
            if (text.indexOf('http://') === 0 || text.indexOf('https://') === 0) {
                playStream(text, 'VK Видео');
            } else {
                searchByTitle(text);
            }
        });
    }

    function getCurrentMovieTitle() {
        try {
            var active = Lampa.Activity.active();
            if (active && active.card) {
                var year = (active.card.release_date || active.card.first_air_date || '').slice(0, 4);
                var name = active.card.title || active.card.name || '';
                return (name + (year ? ' ' + year : '')).trim();
            }
        } catch (e) {}
        return '';
    }

    function addFloatingButton() {
        if (document.getElementById('vk-floating-btn')) return;

        var btn = document.createElement('div');
        btn.id = 'vk-floating-btn';
        btn.innerText = 'VK';
        btn.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:99999;background:#0077ff;color:#fff;font-weight:700;font-size:14px;padding:10px 14px;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,0.45);cursor:pointer;user-select:none;';

        btn.addEventListener('click', function () {
            var title = getCurrentMovieTitle();
            if (title) {
                searchByTitle(title);
            } else {
                openManualInput();
            }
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
