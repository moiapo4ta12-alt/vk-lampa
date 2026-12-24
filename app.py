from flask import Flask, request, jsonify
from flask_cors import CORS
import yt_dlp

app = Flask(__name__)
CORS(app)

def extract_stream(url):
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'format': 'best[ext=mp4]/best',
        'skip_download': True,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
        return {
            'title': info.get('title', 'VK Видео'),
            'url': info.get('url'),
            'duration': info.get('duration', 0)
        }

@app.route('/')
def home():
    video_url = request.args.get('url')
    if not video_url:
        return jsonify({'error': 'Missing url parameter'}), 400
    try:
        data = extract_stream(video_url)
        if not data.get('url'):
            return jsonify({'error': 'Stream URL not found'}), 404
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/search')
def search():
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'error': 'Missing q parameter'}), 400

    # Ищем видео (приоритет по запросу, ограничим 8 результатами для скорости)
    search_query = f"ytsearch8:{query} смотреть онлайн"
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'extract_flat': True,
        'skip_download': True,
    }
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            result = ydl.extract_info(search_query, download=False)
            entries = result.get('entries', []) if result else []
            items = []
            for entry in entries:
                if not entry:
                    continue
                vid_url = entry.get('url') or ''
                if not vid_url.startswith('http'):
                    vid_url = f"https://www.youtube.com/watch?v={entry.get('id', '')}"
                items.append({
                    'title': entry.get('title', 'Без названия'),
                    'url': vid_url,
                    'duration': entry.get('duration') or 0
                })
            return jsonify({'results': items})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=10000)
