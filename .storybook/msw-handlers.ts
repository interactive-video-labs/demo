import { http, HttpResponse } from 'msw';

export const mswHandlers = [
  http.get(
    'https://interactive-video-labs.github.io/data/ivlabs-player-config.json',
    () =>
      HttpResponse.json({
        videoUrl: 'https://example.com/demo.mp4',
        locale: 'en',
        autoplay: false,
        loop: false,
        debugger: false,
        cues: [],
        translations: {},
      }),
  ),
  http.get('https://example.com/demo.mp4', () =>
    HttpResponse.arrayBuffer(new ArrayBuffer(0), {
      headers: { 'Content-Type': 'video/mp4' },
    }),
  ),
];
